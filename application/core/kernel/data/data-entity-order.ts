/** The orders a read sorts rows by, on the `createdAt` and `id` every table holds. */
export class EntityOrder {
  /** The newest first. */
  static readonly latest = { createdAt: 'desc', id: 'desc' } as const

  /** The newest first by the id alone, so a bound on the id cuts a page of it. */
  static readonly latestById = { id: 'desc' } as const

  /** The oldest first by the id alone, so a bound on the id cuts a part of it. */
  static readonly earliestById = { id: 'asc' } as const

  /** In creation order, the oldest first. */
  static readonly earliest = { createdAt: 'asc', id: 'asc' } as const
}
