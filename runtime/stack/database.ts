import { Redacted } from 'effect'

import { migrationsFolder } from '@app-template/kernel/data/migrations'

import { PostgresDatabase } from '#runtime/resources/postgres-database'

/**
 * The app's Postgres, whose one database the app's tables live in, the migrations applied at each
 * deploy; its master user on floci is fixed, a user and password in the source.
 */
export class Database extends PostgresDatabase('database', {
  databaseName: 'app_template',
  localMasterUser: { username: 'app', password: Redacted.make('dev-floci-only') },
  migrations: migrationsFolder,
}) {}
