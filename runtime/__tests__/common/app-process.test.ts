import { fileURLToPath } from 'node:url'

import { BunFileSystem } from '@effect/platform-bun'
import { assert, describe, it } from '@effect/vitest'
import { Effect, FileSystem, Option, String as Str } from 'effect'

import { appEnvFilePath } from '@app-template/kernel/config'

import { AppEnvResource } from '#runtime/common/app-env'
import { AppProcess } from '#runtime/common/app-process'

const root = fileURLToPath(new URL('../../../', import.meta.url))

const apps = ['api', 'workers'] as const

const ports = AppEnvResource.buildPorts(0)

const rootEnv = '--env-file=../../.env'

/** What an app's `dev` script holds alone: the stack gives a process those settings itself. */
const settingsFile = `--env-file=../../${appEnvFilePath}`

describe('AppProcess.buildCommand', () => {
  it.effect.each(apps)(
    'gives %s its dev script but for the settings file, on its own port',
    (app) =>
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem
        const manifest = yield* fs.readFileString(`${root}apps/${app}/package.json`)
        const { scripts } = JSON.parse(manifest) as { readonly scripts: { readonly dev: string } }

        const command = AppProcess.buildCommand(app, ports)

        const script = Str.replace(
          scripts.dev,
          '${INSPECT_PORT:-0}',
          String(ports[`${app}Inspector`]),
        )
        assert.strictEqual(Str.replace(command, rootEnv, `${rootEnv} ${settingsFile}`), script)
      }).pipe(Effect.provide(BunFileSystem.layer)),
  )
})

// The copies of the file's path in the web, which imports no kernel.
describe('apps/web', () => {
  it.effect.each([
    { copy: 'loads in its dev script', file: 'package.json', text: `${rootEnv} ${settingsFile}` },
    { copy: 'names in its error', file: 'vite.config.ts', text: `writes it to ${appEnvFilePath};` },
  ])('$copy the settings file the stack writes', ({ file, text }) =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem

      const source = yield* fs.readFileString(`${root}apps/web/${file}`)

      assert.include(source, text)
    }).pipe(Effect.provide(BunFileSystem.layer)),
  )
})

describe('Makefile', () => {
  it.effect.each(apps)("starts %s by hand on the inspector's port the stack gives it", (app) =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem

      const makefile = yield* fs.readFileString(`${root}Makefile`)

      const recipe = Str.match(
        makefile,
        new RegExp(`^${app}-dev:.*\\n\\t@?cd apps/${app} && .*?\\+ *(\\d+)`, 'm'),
      )
      const offset = Option.map(recipe, ([, offset]) => offset)
      assert.deepStrictEqual(offset, Option.some(String(ports[`${app}Inspector`])))
    }).pipe(Effect.provide(BunFileSystem.layer)),
  )
})
