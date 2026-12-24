import { assert, describe, it } from '@effect/vitest'
import { Cause, DateTime, Effect, Equal, Option, Schema } from 'effect'
import { Model } from 'effect/schema'

import { epoch, issuesOf, isUuidV7 } from '@app-template/packages/testing'

import { SchemaCodec } from '#schema/schema-codec'
import { SchemaId } from '#schema/schema-id'
import { SchemaRowCodec } from '#schema/schema-row-codec'

const OrderId = SchemaId.build('OrderId')
const CustomerId = SchemaId.build('CustomerId')

class Order extends Model.Class<Order>('Order')({
  createdAt: Model.DateTimeInsertFromDate,
  customerId: CustomerId.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  id: Model.UuidV7Insert(OrderId),
  note: Schema.OptionFromNullOr(Schema.String.check(Schema.isNonEmpty())).pipe(
    Schema.withConstructorDefault(Effect.succeedNone),
  ),
  status: Schema.Literals(['placed', 'shipped']).pipe(
    Schema.withConstructorDefault(Effect.succeed('placed' as const)),
  ),
  updatedAt: Model.DateTimeUpdateFromDate,
}) {}

const readAt = DateTime.makeUnsafe('2026-11-09T00:00:00.000Z')

/** A shipped order as a read returns it, its `updatedAt` older than the test clock's now. */
const order = new Order({
  createdAt: readAt,
  customerId: CustomerId.make('0192d4e0-7b3a-7c00-8000-000000000002'),
  id: OrderId.make('0192d4e0-7b3a-7c00-8000-000000000001'),
  note: Option.some('fragile'),
  status: 'shipped',
  updatedAt: readAt,
})

/** A refund of `order`: a second member of the union a ledger reads, apart by its status. */
class Refund extends Model.Class<Refund>('Refund')({
  createdAt: Model.DateTimeInsertFromDate,
  customerId: CustomerId.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  id: Model.UuidV7Insert(OrderId),
  status: Schema.Literal('refunded'),
  updatedAt: Model.DateTimeUpdateFromDate,
}) {}

/** A row of the ledger, an order or its refund by the status it holds. */
const Entry = Model.Union([Order, Refund])

const refund = new Refund({
  createdAt: readAt,
  customerId: order.customerId,
  id: order.id,
  status: 'refunded',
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

describe('SchemaRowCodec.decodeUnknownOne', () => {
  it.effect.each([
    { member: Order, value: order },
    { member: Refund, value: refund },
  ])('decodes the row of a $value.status entry into its member of the union', ({ member, value }) =>
    Effect.gen(function* () {
      const row = yield* SchemaCodec.encode(Entry)(value)

      const decoded = yield* SchemaRowCodec.decodeUnknownOne(Entry)(Option.some(row))

      assert.strictEqual(Option.getOrThrow(decoded).constructor, member)
      assert.isTrue(Equal.equals(Option.getOrThrow(decoded), value))
    }),
  )

  it.effect('dies on a row of no member, refusing its status', () =>
    Effect.gen(function* () {
      const row = yield* SchemaCodec.encode(Entry)(order)

      const decoded = SchemaRowCodec.decodeUnknownOne(Entry)(
        Option.some({ ...row, status: 'lost' }),
      )
      const defect = yield* decoded.pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

      assert.isTrue(Schema.isSchemaError(defect))
      assert.deepStrictEqual(issuesOf(defect), [
        { message: 'Expected "placed" | "shipped"', path: ['value', 'status'] },
      ])
    }),
  )
})

describe('SchemaRowCodec.decodeUnknownMany', () => {
  it.effect('decodes the rows of each member of the union into their members, in order', () =>
    Effect.gen(function* () {
      const rows = yield* SchemaCodec.encode(Schema.Array(Entry))([refund, order])

      const decoded = yield* SchemaRowCodec.decodeUnknownMany(Entry)(rows)

      // A strict deep equality compares prototypes too, so each row's member is checked with it.
      assert.deepStrictEqual(decoded, [refund, order])
    }),
  )
})

describe('SchemaRowCodec.encodeInsert', () => {
  it.effect("encodes a record of either variant as it is, its id and times the record's own", () =>
    Effect.gen(function* () {
      const encode = SchemaRowCodec.encodeInsert(Entry)

      assert.deepStrictEqual(
        [yield* encode(order), yield* encode(refund)],
        [yield* SchemaCodec.encode(Order)(order), yield* SchemaCodec.encode(Refund)(refund)],
      )
    }),
  )

  it.effect('leaves a relation the record holds out of its row', () =>
    Effect.gen(function* () {
      class Line extends Model.Class<Line>('Line')({
        id: Schema.String,
        order: Order.pipe(Model.FieldOnly(['select'])),
      }) {}

      const row = yield* SchemaRowCodec.encodeInsert(Line)(new Line({ id: 'line-1', order }))

      assert.deepStrictEqual(row, { id: 'line-1' })
    }),
  )

  it.effect('dies on a value its variant refuses', () =>
    Effect.gen(function* () {
      const cause = yield* SchemaRowCodec.encodeInsert(Order)({
        ...order,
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

describe('SchemaRowCodec.makeInsert', () => {
  it.effect('makes a new record with its defaults and encodes its row', () =>
    Effect.gen(function* () {
      const { set, row } = yield* SchemaRowCodec.makeInsert(Order)({ customerId: order.customerId })

      assert.isTrue(isUuidV7(set.id))
      assert.deepStrictEqual(
        [set, row],
        [
          {
            createdAt: epoch,
            customerId: order.customerId,
            id: set.id,
            note: Option.none(),
            status: 'placed',
            updatedAt: epoch,
          },
          {
            createdAt: new Date(0),
            customerId: order.customerId,
            id: set.id,
            note: null,
            status: 'placed',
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
    { input: order, name: 'a record as read' },
    { input: { id: order.id, note: order.note, status: 'shipped' } as const, name: 'its fields' },
  ])('makes the row of $name, keeping its fields and moving updatedAt to now', ({ input }) =>
    Effect.gen(function* () {
      const { set, row } = yield* SchemaRowCodec.makeUpdate(Order)(input)

      assert.deepStrictEqual(
        [set, row],
        [
          { id: order.id, note: order.note, status: 'shipped', updatedAt: epoch },
          { id: order.id, note: 'fragile', status: 'shipped', updatedAt: new Date(0) },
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
      const { row } = yield* update({ customerId: order.customerId, id: order.id })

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
          insert: Schema.Number,
          select: Schema.Number,
          update: Schema.Number.pipe(Schema.withConstructorDefault(Effect.succeed(0))),
        }),
        updatedAt: Model.DateTimeUpdateFromDate,
      }) {}

      const { row } = yield* SchemaRowCodec.makeUpdate(Task)({ id: order.id, priority: 5 })

      assert.deepStrictEqual(row, { id: order.id, priority: 5, updatedAt: new Date(0) })
    }),
  )
})
