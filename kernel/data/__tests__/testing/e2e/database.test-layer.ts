import { Layer } from 'effect'

import { PgClientTest } from '@app-template/packages/db/testing/e2e'

import { Database } from '#kernel/data/database.client'

/** Publishes `PgClient` too, so a test can open transactions on the connection `Database` uses. */
export const DatabaseTest = Database.layer.pipe(Layer.provideMerge(PgClientTest))
