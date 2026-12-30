import type { Config } from 'drizzle-kit'

/**
 * No credentials: `generate` needs no database.
 * drizzle-kit resolves these paths against the working directory, the root, not this file.
 */
export default {
  dialect: 'postgresql',
  out: 'core/kernel/data/migrations',
  schema: 'core/kernel/data/*/*.table.ts',
} satisfies Config
