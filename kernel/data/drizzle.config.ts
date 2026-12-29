import type { Config } from 'drizzle-kit'

/**
 * No credentials: `generate` needs no database.
 * drizzle-kit resolves these paths against the working directory, the root, not this file.
 */
export default {
  dialect: 'postgresql',
  out: 'kernel/data/migrations',
  schema: 'kernel/data/*/*.table.ts',
} satisfies Config
