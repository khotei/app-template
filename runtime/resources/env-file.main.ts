import { chmodSync, writeFileSync } from 'node:fs'

/**
 * Writes the env file `EnvFile` declares (`runtime/resources/env-file.ts`), which spawns it, never
 * imports it: `bun env-file.main.ts <path> <stage> <key>...`, each key's value from its own
 * environment. A line per key, `KEY="value"`, `$` escaped, the one character Bun's reader
 * unescapes there (it expands `$NAME` and keeps a backslash before any other); the file is its
 * owner's alone, as it holds the database's password.
 */
const [path = '', stage = '', ...keys] = process.argv.slice(2)

const lines = keys.map((key) => `${key}="${(process.env[key] ?? '').replaceAll('$', '\\$')}"`)
const header = `# Written by the app stack of stage ${stage} at ${new Date().toISOString()}; make app-start rewrites it, make reset removes it.`

writeFileSync(path, [header, ...lines, ''].join('\n'), { mode: 0o600 })
// The mode above applies to a new file alone.
chmodSync(path, 0o600)
console.log(`wrote ${path}`)
