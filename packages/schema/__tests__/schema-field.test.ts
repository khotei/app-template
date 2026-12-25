import { assert, describe, it } from '@effect/vitest'
import { Effect, Option, Schema, Struct } from 'effect'
import { Model } from 'effect/schema'

import { issuePathsOf, issuesOf } from '@app-template/packages/testing'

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

/** The rows of `orders`, a placed or a shipped order by the status it holds. */
const Order = Model.Union([PlacedOrder, ShippedOrder])

describe('SchemaField.Never', () => {
  it('is none on a variant built without it', () => {
    const placed = new PlacedOrder({ id: 'order-1', status: 'placed' })

    assert.deepStrictEqual(placed.carrier, Option.none())
  })

  it.effect('refuses a value a variant is built with, naming the column', () =>
    Effect.gen(function* () {
      const issue = yield* PlacedOrder.makeEffect({
        // @ts-expect-error a placed order takes no carrier
        carrier: Option.some('post'),
        id: 'order-1',
        status: 'placed',
      }).pipe(Effect.flip)

      assert.deepStrictEqual(issuePathsOf(new Schema.SchemaError(issue)), [['carrier', 'value']])
    }),
  )

  it.effect('writes null on insert and decodes null back to none', () =>
    Effect.gen(function* () {
      const placed = new PlacedOrder({ id: 'order-1', status: 'placed' })

      const row = yield* SchemaRowCodec.encodeInsert(PlacedOrder)(placed)
      const read = yield* SchemaRowCodec.decodeUnknownOne(Order)(Option.some(row))

      assert.deepStrictEqual(row, { carrier: null, id: 'order-1', status: 'placed' })
      assert.deepStrictEqual(read, Option.some(placed))
    }),
  )

  it.effect('refuses a row that fills it, naming the column and what it expects', () =>
    Effect.gen(function* () {
      const row = { carrier: 'post', id: 'order-1', status: 'placed' }

      const defect = yield* SchemaRowCodec.decodeUnknownOne(Order)(Option.some(row)).pipe(
        Effect.catchDefect((defect) => Effect.succeed(defect)),
      )

      assert.isTrue(Schema.isSchemaError(defect))
      assert.deepStrictEqual(issuesOf(defect), [
        {
          message: 'Expected null, as this variant never fills the column',
          path: ['value', 'carrier'],
        },
      ])
    }),
  )

  it('is held by the select and insert variants alone', () => {
    const holds = (fields: Schema.Struct.Fields) => Struct.keys(fields).includes('carrier')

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
