import { chmodSync, writeFileSync } from 'node:fs'

/**
 * Writes the env file `AppEnvResource.write` declares (`runtime/stack/app-env.ts`), which spawns
 * it, never imports it: `APP_ENV_PATH=<path> bun app-env.main.ts <stage> <key>...`, each key's
 * value from its own environment, the path there too. A line per key, `KEY="value"`; the file is
 * its owner's alone, as it holds the database's password.
 *
 * WORKAROUND(no issue): Bun's dotenv reader expands `$NAME` in a double-quoted value and keeps a
 * backslash before any other character, so `$` alone is escaped; it goes if Bun reads a quoted
 * value literally.
 */
const path = process.env.APP_ENV_PATH ?? ''
const [stage = '', ...keys] = process.argv.slice(2)

const lines = keys.map((key) => `${key}="${(process.env[key] ?? '').replaceAll('$', '\\$')}"`)
const header = `# Written by the app stack of stage ${stage} at ${new Date().toISOString()}; make app-start rewrites it, make reset removes it.`

writeFileSync(path, [header, ...lines, ''].join('\n'), { mode: 0o600 })
// The mode above applies to a new file alone.
chmodSync(path, 0o600)
console.log(`wrote ${path}`)
