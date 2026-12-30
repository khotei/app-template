import { Layer } from 'effect'

import { DatabaseClient } from '#data/database.client'
import { PgClientTest } from '#db/testing/e2e'

/**
 * A test client: `DatabaseClient` over `PgClientTest`, publishing its `PgClient` too, so a test
 * can open transactions on the connection `DatabaseClient` uses.
 */
export const DatabaseClientTest = DatabaseClient.layer.pipe(Layer.provideMerge(PgClientTest))
