import { migrationsFolder } from '@app-template/kernel/data/migrations'

import { PostgresDatabase } from '#runtime/resources/postgres-database'

/**
 * The app's Postgres, whose one database the app's tables live in, the migrations applied at each
 * deploy.
 */
export class Database extends PostgresDatabase('database', {
  databaseName: 'app_template',
  migrations: migrationsFolder,
}) {}
