import { PgClient } from '@effect/sql-pg'
import { Effect, FileSystem, Layer } from 'effect'

import { databaseCaPath, databaseUrl } from '#kernel/config/config'

/**
 * A process's `PgClient`, one pool for its life on `DATABASE_URL`, the database's certificate
 * checked against the CA at `DATABASE_CA_PATH`, both read as it is built: Bun takes no
 * `NODE_EXTRA_CA_CERTS` from an env file, and the client refuses a URL's `sslmode=no-verify`.
 */
export const PgClientFromConfig = Layer.unwrap(
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const url = yield* databaseUrl
    const caPath = yield* databaseCaPath
    const ca = yield* fs.readFileString(caPath)

    return PgClient.layer({ url, ssl: { ca } })
  }),
)
