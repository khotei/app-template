/** The orders a read sorts rows by, on the `createdAt` and `id` every table holds. */
export class EntityOrder {
  /** The newest first. */
  static readonly latest = { createdAt: 'desc', id: 'desc' } as const

  /** In creation order, the oldest first. */
  static readonly earliest = { createdAt: 'asc', id: 'asc' } as const
}
