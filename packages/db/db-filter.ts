import {
  type AnyTableFilter,
  relationsFilterToSQL,
  SQL,
  sql,
  type Table,
  type TableFilter,
} from 'drizzle-orm'

import { UndefinedOr } from 'effect'

export class DbFilter {
  /**
   * The condition of `filter`, the object a relational query takes as its `where` bare, for a
   * statement of the core builder (`update`, `delete`, a plain `select`). It always returns one,
   * so no such statement goes without its `WHERE`: a filter with no condition matches no row.
   */
  static readonly encode = <TTable extends Table>(
    table: TTable,
    filter: TableFilter<TTable>,
  ): SQL =>
    /*
     * WORKAROUND(no issue): Drizzle's type for any table's filter takes no plain value, so no
     * filter of a table is assignable to it; its own queries hand it one the same way. It goes
     * when `relationsFilterToSQL` takes a table's own filter.
     */
    UndefinedOr.match(relationsFilterToSQL(table, filter as AnyTableFilter).sql, {
      onDefined: (chunks) => new SQL(chunks),
      onUndefined: () => sql`false`,
    })
}
