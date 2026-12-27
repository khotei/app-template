import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Option, Schema, Struct } from 'effect'
import { Model } from 'effect/schema'

import { issuePathsOf } from '@app-template/packages/testing'

import { SchemaField } from '#schema/schema-field'
import { SchemaRowCodec } from '#schema/schema-row-codec'

/** An order not shipped yet: its carrier column is one its status never fills. */
class PlacedOrder extends Model.Class<PlacedOrder>('PlacedOrder')({
  carrier: SchemaField.Never,
  id: Schema.String,
  status: Schema.tag('placed'),
}) {}
class ShippedOrder extends Model.Class<ShippedOrder>('ShippedOrder')({
  carrier: Schema.String,
  id: Schema.String,
  status: Schema.tag('shipped'),
}) {}

/** A line of an order: the order it belongs to is set by the insert alone. */
class OrderLine extends Model.Class<OrderLine>('OrderLine')({
  id: Schema.String,
  orderId: Schema.String.pipe(SchemaField.InsertOnly),
}) {}

/** The rows of `orders`, a placed or a shipped order by the status it holds. */
const Order = Model.Union([PlacedOrder, ShippedOrder])

describe('SchemaField.Never', () => {
  it('is none on a variant built without it', () => {
    const placed = new PlacedOrder({ id: 'order-1', status: 'placed' })

    assert.deepStrictEqual(placed.carrier, Option.none())
  })

  it.effect('writes null on insert and decodes null back to none', () =>
    Effect.gen(function* () {
      const placed = new PlacedOrder({ id: 'order-1', status: 'placed' })

      const row = yield* SchemaRowCodec.encodeInsert(PlacedOrder)(placed)
      const read = yield* SchemaRowCodec.decodeUnknownOne(Order)(Option.some(row))

      assert.deepStrictEqual(row, { carrier: null, id: 'order-1', status: 'placed' })
      assert.deepStrictEqual(read, Option.some(placed))
    }),
  )

  it.effect('refuses a row that fills it, naming the column', () =>
    Effect.gen(function* () {
      const row = { carrier: 'post', id: 'order-1', status: 'placed' }

      const defect = yield* SchemaRowCodec.decodeUnknownOne(Order)(Option.some(row)).pipe(
        Effect.catchDefect((defect) => Effect.succeed(defect)),
      )

      assert.isTrue(Schema.isSchemaError(defect))
      assert.deepStrictEqual(issuePathsOf(defect), [['value', 'carrier']])
    }),
  )

  it('is held by the select and insert variants alone', () => {
    const holds = (fields: Schema.Struct.Fields) => Arr.contains(Struct.keys(fields), 'carrier')

    assert.deepStrictEqual(
      {
        insert: holds(PlacedOrder.insert.fields),
        json: holds(PlacedOrder.json.fields),
        jsonCreate: holds(PlacedOrder.jsonCreate.fields),
        jsonUpdate: holds(PlacedOrder.jsonUpdate.fields),
        select: holds(PlacedOrder.fields),
        update: holds(PlacedOrder.update.fields),
      },
      {
        insert: true,
        json: false,
        jsonCreate: false,
        jsonUpdate: false,
        select: true,
        update: false,
      },
    )
  })
})

describe('SchemaField.InsertOnly', () => {
  it('leaves its column out of the two variants of an update alone', () => {
    const holds = (fields: Schema.Struct.Fields) => Arr.contains(Struct.keys(fields), 'orderId')

    assert.deepStrictEqual(
      {
        insert: holds(OrderLine.insert.fields),
        json: holds(OrderLine.json.fields),
        jsonCreate: holds(OrderLine.jsonCreate.fields),
        jsonUpdate: holds(OrderLine.jsonUpdate.fields),
        select: holds(OrderLine.fields),
        update: holds(OrderLine.update.fields),
      },
      {
        insert: true,
        json: true,
        jsonCreate: true,
        jsonUpdate: false,
        select: true,
        update: false,
      },
    )
  })
})
