import { mkdtempSync, readFileSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { assert, describe, it } from '@effect/vitest'

const writer = fileURLToPath(new URL('../../resources/env-file.main.ts', import.meta.url))

/** Runs `bun` with `args` and `env` over this process's, handing back what it printed. */
const runBun = (args: ReadonlyArray<string>, env: Record<string, string> = {}) => {
  const run = Bun.spawnSync(['bun', ...args], { env: { ...process.env, ...env } })
  assert.strictEqual(run.exitCode, 0, run.stderr.toString())
  return run.stdout.toString()
}

describe('env-file.main', () => {
  it('writes values Bun reads back as they were, $ and # included, for its owner alone', () => {
    // A tree's path may hold a space, which Alchemy's command splits on: the path goes by env.
    const path = join(mkdtempSync(join(tmpdir(), 'env file-')), 'app.env')
    const values = { DATABASE_URL: 'postgresql://app:p$a#ss@db:5432/app', PORT: '3030' }

    runBun([writer, 'app_tree', 'DATABASE_URL', 'PORT'], { ...values, APP_ENV_PATH: path })
    const read = runBun([
      `--env-file=${path}`,
      '-e',
      'console.log(JSON.stringify([process.env.DATABASE_URL, process.env.PORT]))',
    ])

    assert.deepStrictEqual(JSON.parse(read), [values.DATABASE_URL, values.PORT])
    assert.strictEqual(statSync(path).mode & 0o777, 0o600)
    assert.match(readFileSync(path, 'utf8'), /^# .*app_tree/)
  })
})
