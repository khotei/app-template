// eslint-disable-next-line import/no-extraneous-dependencies -- the root's, run by make migration
import { defineConfig } from 'drizzle-kit'

/**
 * No credentials: `generate` needs no database.
 * drizzle-kit resolves these paths against the working directory, the root, not this file.
 */
export default defineConfig({
  dialect: 'postgresql',
  out: 'kernel/data/migrations',
  schema: 'kernel/data/*/*.table.ts',
})
