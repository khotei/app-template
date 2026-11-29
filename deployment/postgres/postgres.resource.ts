import * as AWS from '@alchemy.run/aws'

import { migrationsFolder } from '@app-template/kernel/data'

/** The one database of the instance, which the app's tables live in. */
export const databaseName = 'app_template'

/** The app's Postgres, its master password a secret RDS manages, which the bindings read. */
export const Database = AWS.RDS.DBInstance('database', {
  engine: 'postgres',
  engineVersion: '18',
  dbInstanceClass: 'db.t4g.micro',
  allocatedStorage: 20,
  dbName: databaseName,
  masterUsername: 'app',
  manageMasterUserPassword: true,
  // The host's processes reach floci's instance from outside, which a stage on AWS must not allow.
  publiclyAccessible: true,
  // Applied from this machine at each deploy; drizzle-kit's own history is converted once.
  migrations: migrationsFolder,
  migrationsTransport: 'direct',
})
