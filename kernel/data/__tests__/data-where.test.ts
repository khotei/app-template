import { assert, describe, it } from '@effect/vitest'
import { DateTime, Option } from 'effect'

import { Where, type WhereValue } from '#kernel/data/data-where'

describe('Where.encode', () => {
  it.each<{ name: string; id: WhereValue<string>; filter: unknown }>([
    { filter: 'a', id: 'a', name: 'a value' },
    { filter: { in: ['a', 'b'] }, id: ['a', 'b'], name: 'a list' },
    { filter: { gte: 'a', lte: 'c' }, id: { from: 'a', to: 'c' }, name: 'a range' },
  ])('takes $name of one field typed WhereValue', ({ id, filter }) => {
    assert.deepStrictEqual(Where.encode({ id }), { id: filter })
  })

  it('leaves a plain value as it is', () => {
    assert.deepStrictEqual(Where.encode({ id: 'a', paid: true }), { id: 'a', paid: true })
  })

  it('turns an Option of none into a column that is null', () => {
    assert.deepStrictEqual(Where.encode({ id: 'a', note: Option.none<string>() }), {
      id: 'a',
      note: { isNull: true },
    })
  })

  it('turns an Option of some into its value', () => {
    assert.deepStrictEqual(Where.encode({ id: 'a', note: Option.some('gift') }), {
      id: 'a',
      note: 'gift',
    })
  })

  it('turns a list into any of its values, as a copy', () => {
    const statuses: ReadonlyArray<'paid' | 'placed'> = ['placed', 'paid']

    const filter = Where.encode({ id: 'a', status: statuses })

    assert.deepStrictEqual(filter, { id: 'a', status: { in: ['placed', 'paid'] } })
    assert.notStrictEqual(filter.status.in, statuses)
  })

  it('turns a range into its bounds, each included, one left out when absent', () => {
    assert.deepStrictEqual(Where.encode({ at: { from: 1 }, id: { from: 'a', to: 'c' } }), {
      at: { gte: 1 },
      id: { gte: 'a', lte: 'c' },
    })
  })

  it('keeps at compile time a bound the range requires as required', () => {
    const since: { readonly from: number; readonly to?: number } = { from: 1 }

    const filter = Where.encode({ at: since })

    const gte: number = filter.at.gte
    assert.strictEqual(gte, 1)
  })

  it('turns a DateTime into its Date, alone, in a list or as a bound of a range', () => {
    const start = DateTime.makeUnsafe('2026-12-15T10:00:00.000Z')
    const end = DateTime.makeUnsafe('2026-12-16T10:00:00.000Z')

    const filter = Where.encode({ at: start, during: { from: start, to: end }, on: [start, end] })

    assert.deepStrictEqual(filter, {
      at: new Date('2026-12-15T10:00:00.000Z'),
      during: {
        gte: new Date('2026-12-15T10:00:00.000Z'),
        lte: new Date('2026-12-16T10:00:00.000Z'),
      },
      on: { in: [new Date('2026-12-15T10:00:00.000Z'), new Date('2026-12-16T10:00:00.000Z')] },
    })
  })
})
