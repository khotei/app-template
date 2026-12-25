import { fileURLToPath } from 'node:url'

import { BunFileSystem } from '@effect/platform-bun'
import { assert, describe, it } from '@effect/vitest'
import { Effect, FileSystem } from 'effect'

import { AppEnvResource } from '#runtime/common/app-env'
import { AppProcess } from '#runtime/common/app-process'

const root = fileURLToPath(new URL('../../../', import.meta.url))

const apps = ['api', 'workers'] as const

const ports = AppEnvResource.buildPorts(0)

const rootEnv = '--env-file=../../.env'

/** What an app's `dev` script holds alone: the stack gives a process those settings itself. */
const settingsFile = '--env-file=../../.alchemy/app.env'

describe('AppProcess.buildCommand', () => {
  it.effect.each(apps)(
    'gives %s its dev script but for the settings file, on its own port',
    (app) =>
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem
        const manifest = yield* fs.readFileString(`${root}apps/${app}/package.json`)
        const { scripts } = JSON.parse(manifest) as { readonly scripts: { readonly dev: string } }

        const command = AppProcess.buildCommand(app, ports)

        const script = scripts.dev.replace('${INSPECT_PORT:-0}', String(ports[`${app}Inspector`]))
        assert.strictEqual(command.replace(rootEnv, `${rootEnv} ${settingsFile}`), script)
      }).pipe(Effect.provide(BunFileSystem.layer)),
  )
})

describe('Makefile', () => {
  it.effect.each(apps)("starts %s by hand on the inspector's port the stack gives it", (app) =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem

      const makefile = yield* fs.readFileString(`${root}Makefile`)

      const recipe = makefile.match(
        new RegExp(`^${app}-dev:.*\\n\\t@?cd apps/${app} && .*?\\+ *(\\d+)`, 'm'),
      )
      assert.strictEqual(recipe?.[1], String(ports[`${app}Inspector`]))
    }).pipe(Effect.provide(BunFileSystem.layer)),
  )
})
