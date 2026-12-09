import { migrationsFolder } from '@app-template/kernel/data/migrations'

import { AuroraDatabase } from '#runtime/templates/aurora-database.template'

/**
 * The app's Postgres, whose one database the app's tables live in, the migrations applied at each
 * deploy.
 */
export class Database extends AuroraDatabase('database', {
  databaseName: 'app_template',
  migrations: migrationsFolder,
}) {}
