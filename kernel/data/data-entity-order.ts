import { type AnyColumn, desc } from 'drizzle-orm'

/** The orders a read sorts rows by, on the `createdAt` and `id` every table holds. */
export class EntityOrder {
  /**
   * A callback: a read that puts a term of its own first spreads this one's result after it, in a
   * list.
   */
  static readonly buildNewestFirst = (row: {
    readonly createdAt: AnyColumn
    readonly id: AnyColumn
  }) => [desc(row.createdAt), desc(row.id)]

  static readonly inCreationOrder = { createdAt: 'asc', id: 'asc' } as const
}
