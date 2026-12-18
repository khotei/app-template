import { assert, describe, it } from '@effect/vitest'
import { Cause, DateTime, Effect, Equal, Option, Schema } from 'effect'
import { Model } from 'effect/schema'

import { epoch, isUuidV7 } from '@app-template/packages/testing'

import { SchemaCodec } from '#schema/schema-codec'
import { SchemaId } from '#schema/schema-id'
import { SchemaRowCodec } from '#schema/schema-row-codec'

const OrderId = SchemaId.build('OrderId')
const CustomerId = SchemaId.build('CustomerId')

class Order extends Model.Class<Order>('Order')({
  id: Model.UuidV7Insert(OrderId),
  customerId: CustomerId.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  status: Schema.Literals(['placed', 'shipped']).pipe(
    Schema.withConstructorDefault(Effect.succeed('placed' as const)),
  ),
  note: Schema.OptionFromNullOr(Schema.String.check(Schema.isNonEmpty())).pipe(
    Schema.withConstructorDefault(Effect.succeedNone),
  ),
  createdAt: Model.DateTimeInsertFromDate,
  updatedAt: Model.DateTimeUpdateFromDate,
}) {}

const readAt = DateTime.makeUnsafe('2026-11-09T00:00:00.000Z')

/** A shipped order as a read returns it, its `updatedAt` older than the test clock's now. */
const order = new Order({
  id: OrderId.make('0192d4e0-7b3a-7c00-8000-000000000001'),
  customerId: CustomerId.make('0192d4e0-7b3a-7c00-8000-000000000002'),
  status: 'shipped',
  note: Option.some('fragile'),
  createdAt: readAt,
  updatedAt: readAt,
})

describe('SchemaRowCodec.decodeOne and decodeMany', () => {
  it.effect('decode the rows a read returns into the model', () =>
    Effect.gen(function* () {
      const row = yield* SchemaCodec.encode(Order)(order)

      const one = yield* SchemaRowCodec.decodeOne(Order)(Option.some(row))
      const none = yield* SchemaRowCodec.decodeOne(Order)(Option.none())
      const [many] = yield* SchemaRowCodec.decodeMany(Order)([row])

      assert.instanceOf(Option.getOrThrow(one), Order)
      assert.isTrue(Equal.equals(Option.getOrThrow(one), order))
      assert.isTrue(Option.isNone(none))
      assert.isTrue(Equal.equals(many, order))
    }),
  )

  it.effect('dies on a row of another shape', () =>
    Effect.gen(function* () {
      const { createdAt: _, ...drifted } = yield* SchemaCodec.encode(Order)(order)

      // @ts-expect-error a row without createdAt is no Order's
      const decoded = SchemaRowCodec.decodeOne(Order)(Option.some(drifted))
      const defect = yield* decoded.pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

      assert.isTrue(Schema.isSchemaError(defect))
    }),
  )
})

describe('SchemaRowCodec.makeInsert', () => {
  it.effect('makes a new record with its defaults and encodes its row', () =>
    Effect.gen(function* () {
      const { set, row } = yield* SchemaRowCodec.makeInsert(Order)({ customerId: order.customerId })

      assert.isTrue(isUuidV7(set.id))
      assert.deepStrictEqual(
        [set, row],
        [
          {
            id: set.id,
            customerId: order.customerId,
            status: 'placed',
            note: Option.none(),
            createdAt: epoch,
            updatedAt: epoch,
          },
          {
            id: set.id,
            customerId: order.customerId,
            status: 'placed',
            note: null,
            createdAt: new Date(0),
            updatedAt: new Date(0),
          },
        ],
      )
    }),
  )

  it.effect('dies on a value its variant refuses, the defect reading as its message', () =>
    Effect.gen(function* () {
      const cause = yield* SchemaRowCodec.makeInsert(Order)({
        customerId: order.customerId,
        note: Option.some(''),
      }).pipe(Effect.sandbox, Effect.flip)

      assert.isTrue(Cause.hasDies(cause))
      assert.strictEqual(
        Cause.pretty(cause),
        'SchemaError: Expected a value with a length of at least 1\n  at ["note"]["value"]',
      )
    }),
  )
})

describe('SchemaRowCodec.makeUpdate', () => {
  it.effect.each([
    { name: 'a record as read', input: order },
    { name: 'its fields', input: { id: order.id, status: 'shipped', note: order.note } as const },
  ])('makes the row of $name, keeping its fields and moving updatedAt to now', ({ input }) =>
    Effect.gen(function* () {
      const { set, row } = yield* SchemaRowCodec.makeUpdate(Order)(input)

      assert.deepStrictEqual(
        [set, row],
        [
          { id: order.id, status: 'shipped', note: order.note, updatedAt: epoch },
          { id: order.id, status: 'shipped', note: 'fragile', updatedAt: new Date(0) },
        ],
      )
    }),
  )

  it.effect('leaves a field the input leaves out off the row, though the variant defaults it', () =>
    Effect.gen(function* () {
      const { set, row } = yield* SchemaRowCodec.makeUpdate(Order)({
        id: order.id,
        note: order.note,
      })

      assert.deepStrictEqual(
        [set, row],
        [
          { id: order.id, note: order.note, updatedAt: epoch },
          { id: order.id, note: 'fragile', updatedAt: new Date(0) },
        ],
      )
    }),
  )

  it.effect('leaves a field written once out of the row', () =>
    Effect.gen(function* () {
      const update = SchemaRowCodec.makeUpdate(Order)

      // @ts-expect-error customerId is written once, by the insert
      const { row } = yield* update({ id: order.id, customerId: order.customerId })

      assert.deepStrictEqual(row, { id: order.id, updatedAt: new Date(0) })
    }),
  )

  it.effect('dies on a kept field of another type', () =>
    Effect.gen(function* () {
      const update = SchemaRowCodec.makeUpdate(Order)

      // @ts-expect-error status is kept, so it takes only a status
      const cause = yield* update({ id: order.id, status: 'lost' }).pipe(
        Effect.sandbox,
        Effect.flip,
      )

      assert.isTrue(Cause.hasDies(cause))
      assert.strictEqual(
        Cause.pretty(cause),
        'SchemaError: Expected "placed" | "shipped"\n  at ["status"]',
      )
    }),
  )

  it.effect('keeps a value passed for a field only the update variant holds, defaulted', () =>
    Effect.gen(function* () {
      class Counter extends Model.Class<Counter>('Counter')({
        id: Model.UuidV7Insert(OrderId),
        step: Schema.Number.pipe(
          Schema.withConstructorDefault(Effect.succeed(7)),
          Model.FieldOnly(['update']),
        ),
        updatedAt: Model.DateTimeUpdateFromDate,
      }) {}

      const { row } = yield* SchemaRowCodec.makeUpdate(Counter)({ id: order.id, step: 3 })

      assert.deepStrictEqual(row, { id: order.id, step: 3, updatedAt: new Date(0) })
    }),
  )

  it.effect('keeps a value passed for a field the update variant defaults without Override', () =>
    Effect.gen(function* () {
      class Task extends Model.Class<Task>('Task')({
        id: Model.UuidV7Insert(OrderId),
        priority: Model.Field({
          select: Schema.Number,
          insert: Schema.Number,
          update: Schema.Number.pipe(Schema.withConstructorDefault(Effect.succeed(0))),
        }),
        updatedAt: Model.DateTimeUpdateFromDate,
      }) {}

      const { row } = yield* SchemaRowCodec.makeUpdate(Task)({ id: order.id, priority: 5 })

      assert.deepStrictEqual(row, { id: order.id, priority: 5, updatedAt: new Date(0) })
    }),
  )
})
