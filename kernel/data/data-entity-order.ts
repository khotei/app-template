import { type AnyColumn, desc } from 'drizzle-orm'

/** The orders a read sorts rows by, on the `createdAt` and `id` every table holds. */
export class EntityOrder {
  static readonly newestFirst = { createdAt: 'desc', id: 'desc' } as const

  /** `newestFirst` over the columns of `row`, for a read that sorts by another term before it. */
  static readonly buildNewestFirst = (row: {
    readonly createdAt: AnyColumn
    readonly id: AnyColumn
  }) => [desc(row.createdAt), desc(row.id)]

  static readonly inCreationOrder = { createdAt: 'asc', id: 'asc' } as const
}
