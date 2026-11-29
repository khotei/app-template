import { fileURLToPath } from 'node:url'

import * as AWS from '@alchemy.run/aws'

/** The repo's own drizzle-kit history: the database every clone copies. */
const migrations = fileURLToPath(new URL('../../../kernel/data/migrations', import.meta.url))

export const Db = AWS.RDS.DBInstance('Db', {
  engine: 'postgres',
  engineVersion: '18',
  dbInstanceClass: 'db.t4g.micro',
  allocatedStorage: 20,
  dbName: 'app',
  masterUsername: 'app_admin',
  manageMasterUserPassword: true,
  publiclyAccessible: true,
  migrations,
  migrationsTransport: 'direct',
})
