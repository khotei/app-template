import { fileURLToPath } from 'node:url'

import { BunFileSystem } from '@effect/platform-bun'
import { assert, describe, it } from '@effect/vitest'
import { Effect, FileSystem, Path, Redacted } from 'effect'

import * as Test from '@alchemy.run/test/Vitest'

import { AppEnv, appEnvFilePath } from '@app-template/kernel/config'

import { AppEnvResource } from '#runtime/common/app-env'

const { test } = Test.make({ providers: AppEnvResource.provider() })

/** The script that hands the database's URL of `.alchemy/app.env` to the Postgres MCP server. */
const postgresMcp = fileURLToPath(new URL('../../../.misc/claude/postgres-mcp.sh', import.meta.url))

/** The env file's path in a folder of its own, whose name holds a space, as a tree's folder may. */
const envFilePath = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path
  const folder = yield* fs.makeTempDirectoryScoped({ prefix: 'env file-' })
  return path.join(folder, 'app.env')
})

describe('AppEnvResource.File', () => {
  test.provider(
    'writes values Bun reads back as they were, # and a space included, for its owner alone',
    (stack) =>
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem
        const file = yield* envFilePath
        const databaseUrl =
          'postgresql://app:p%40ss%2Fw%3Ard%23@db.example:5432/app_template?sslmode=verify-full'
        const password = 'p#a ss'

        yield* stack.deploy(
          AppEnvResource.File('env', {
            env: { DATABASE_URL: Redacted.make(databaseUrl), PASSWORD: password },
            header: 'Written for stage app_tree',
            path: file,
          }),
        )

        const read = yield* Effect.sync(() => {
          const script = `console.log(JSON.stringify(['DATABASE_URL', 'PASSWORD'].map((key) => process.env[key])))`
          const run = Bun.spawnSync(['bun', `--env-file=${file}`, '-e', script])
          return JSON.parse(run.stdout.toString()) as ReadonlyArray<string>
        })
        const info = yield* fs.stat(file)
        const text = yield* fs.readFileString(file)
        assert.deepStrictEqual(read, [databaseUrl, password])
        assert.strictEqual(info.mode & 0o777, 0o600)
        assert.match(text, /^# Written for stage app_tree\n/)
      }),
  )

  test.provider('removes the file on a destroy', (stack) =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const file = yield* envFilePath
      yield* stack.deploy(
        AppEnvResource.File('env', {
          env: { PORT: '3000' },
          header: 'Written for stage app_tree',
          path: file,
        }),
      )

      yield* stack.destroy()

      const left = yield* fs.exists(file)
      assert.isFalse(left)
    }),
  )
})

describe('.misc/claude/postgres-mcp.sh', () => {
  it.effect('reads the database URL of the file the stack writes, by the key AppEnv declares', () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem

      const script = yield* fs.readFileString(postgresMcp)

      assert.include(script, `sed -n 's/^${AppEnv.key.DATABASE_URL}=`)
      assert.include(script, `"$root/${appEnvFilePath}"`)
    }).pipe(Effect.provide(BunFileSystem.layer)),
  )
})

describe('AppEnvResource.buildPorts', () => {
  it("gives a tree's api, web and the two processes' inspectors the four ports from its base", () => {
    assert.deepStrictEqual(AppEnvResource.buildPorts(3030), {
      api: 3030,
      apiInspector: 3032,
      web: 3031,
      workersInspector: 3033,
    })
  })
})
