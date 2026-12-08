import { chmodSync, writeFileSync } from 'node:fs'

/**
 * Writes the env file `EnvFile` declares (`runtime/resources/env-file.ts`), which spawns it, never
 * imports it: `APP_ENV_PATH=<path> bun env-file.main.ts <stage> <key>...`, each key's value from
 * its own environment, the path there too, as Alchemy splits a command on whitespace. A line per key, `KEY="value"`, `$` escaped, the one character Bun's reader
 * unescapes there (it expands `$NAME` and keeps a backslash before any other); the file is its
 * owner's alone, as it holds the database's password.
 */
const path = process.env.APP_ENV_PATH ?? ''
const [stage = '', ...keys] = process.argv.slice(2)

const lines = keys.map((key) => `${key}="${(process.env[key] ?? '').replaceAll('$', '\\$')}"`)
const header = `# Written by the app stack of stage ${stage} at ${new Date().toISOString()}; make app-start rewrites it, make reset removes it.`

writeFileSync(path, [header, ...lines, ''].join('\n'), { mode: 0o600 })
// The mode above applies to a new file alone.
chmodSync(path, 0o600)
console.log(`wrote ${path}`)
