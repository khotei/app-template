import { Layer } from 'effect'

import { PgClientTest } from '@app-template/core-packages/db/testing/e2e'

import { DatabaseClient } from '#kernel/data/database.client'

/**
 * A test client: `DatabaseClient` over `PgClientTest`, publishing its `PgClient` too, so a test
 * can open transactions on the connection `DatabaseClient` uses.
 */
export const DatabaseClientTest = DatabaseClient.layer.pipe(Layer.provideMerge(PgClientTest))
