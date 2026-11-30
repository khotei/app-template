import * as AWS from '@alchemy.run/aws'

import { migrationsFolder } from '@app-template/kernel/data'

/** The one database of the instance, which the app's tables live in. */
export const databaseName = 'app_template'

/** The instance every stage runs: its engine, size, database and master user. */
export const databaseProps = {
  engine: 'postgres',
  engineVersion: '18',
  dbInstanceClass: 'db.t4g.micro',
  allocatedStorage: 20,
  dbName: databaseName,
  masterUsername: 'app',
} as const

/** The app's Postgres, its master password a secret RDS manages, which the bindings read. */
export const Database = AWS.RDS.DBInstance('database', {
  ...databaseProps,
  manageMasterUserPassword: true,
  // Applied from this machine at each deploy; drizzle-kit's own history is converted once.
  migrations: migrationsFolder,
  migrationsTransport: 'direct',
})
