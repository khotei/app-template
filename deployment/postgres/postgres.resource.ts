import * as AWS from '@alchemy.run/aws'

import { migrationsFolder } from '@app-template/kernel/data'

/** The app's Postgres, its master password a secret RDS manages, which the bindings read. */
export const Database = AWS.RDS.DBInstance('database', {
  engine: 'postgres',
  engineVersion: '18',
  dbInstanceClass: 'db.t4g.micro',
  allocatedStorage: 20,
  dbName: 'app_template',
  masterUsername: 'app',
  manageMasterUserPassword: true,
  // The host's processes reach floci's instance; a stage on AWS comes with ticket 9.
  publiclyAccessible: true,
  // Applied from this machine at each deploy; drizzle-kit's own history is converted once.
  migrations: migrationsFolder,
  migrationsTransport: 'direct',
})
