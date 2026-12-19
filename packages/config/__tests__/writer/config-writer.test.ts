import { BunFileSystem } from '@effect/platform-bun'
import { assert, describe, it } from '@effect/vitest'
import {
  Config,
  ConfigProvider,
  Deferred,
  Effect,
  Fiber,
  FileSystem,
  Layer,
  Record as Rec,
  Redacted,
  Struct,
} from 'effect'

import type { ConfigEntries } from '#config/config-fields'
import { ConfigWriter } from '#config/writer/config-writer'

const databaseUrl = 'postgresql://app:0af3@db.example:5432/app?sslmode=verify-full'

/** What each reader must read back: values a line holds bare, and values it holds in quotes. */
const values = {
  PORT: '3010',
  DATABASE_URL: databaseUrl,
  APP_ENV_FILE: '/t/a b/app.env',
  V_HASH: 'a #b',
  V_LEAD: ' a',
  V_NEWLINE: 'a\nb',
  V_TICK: 'a`b',
  V_QUOTE: "a'b",
}

/** `values`, the database's URL a secret. */
const entries: ConfigEntries = { ...values, DATABASE_URL: Redacted.make(databaseUrl) }

/** Writes `entries` through the writer of `target`. */
const write = Effect.fnUntraced(
  function* (_target: { readonly path: string; readonly header?: string }, entries: ConfigEntries) {
    const writer = yield* ConfigWriter
    yield* writer.write(entries)
  },
  (written, target) => Effect.provide(written, ConfigWriter.layer(target)),
)

describe('ConfigWriter', () => {
  describe('write', () => {
    it.effect(
      'writes each value bare or in double quotes, sorted under the header, as Bun and Effect read it back',
      () =>
        Effect.gen(function* () {
          const fs = yield* FileSystem.FileSystem
          const folder = yield* fs.makeTempDirectoryScoped()
          const path = `${folder}/app.env`

          yield* write({ path, header: 'Written for stage app_x' }, entries)

          const listing = yield* fs.readDirectory(folder)
          const text = yield* fs.readFileString(path)
          const keys = Struct.keys(values)
          const script = `console.log(JSON.stringify(Object.fromEntries(${JSON.stringify(keys)}.map((key) => [key, process.env[key]]))))`
          const readByBun = yield* Effect.sync(
            () =>
              JSON.parse(
                Bun.spawnSync([process.execPath, `--env-file=${path}`, '-e', script], {
                  env: {},
                }).stdout.toString(),
              ) as unknown,
          )
          const readByEffect = yield* Config.all(
            Rec.map(values, (_, key) => Config.String(key)),
          ).parse(ConfigProvider.fromDotEnvContents(text))
          assert.strictEqual(
            text,
            [
              '# Written for stage app_x',
              'APP_ENV_FILE="/t/a b/app.env"',
              `DATABASE_URL=${databaseUrl}`,
              'PORT=3010',
              'V_HASH="a #b"',
              'V_LEAD=" a"',
              'V_NEWLINE="a\nb"',
              `V_QUOTE="a'b"`,
              'V_TICK="a`b"',
              '',
            ].join('\n'),
          )
          assert.deepStrictEqual(listing, ['app.env'])
          assert.deepStrictEqual(readByBun, values)
          assert.deepStrictEqual(readByEffect, values)
        }).pipe(Effect.provide(BunFileSystem.layer)),
    )

    it.effect.each([
      { name: 'a value holding $', value: 'a$b' },
      { name: 'a value holding "', value: 'a"b' },
      { name: 'a value holding \\', value: 'a\\b' },
      { name: 'a value holding a carriage return', value: 'a\rb' },
      { name: 'an empty value', value: '' },
    ])('dies on $name, naming its key alone, and writes no file', ({ value }) =>
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem
        const folder = yield* fs.makeTempDirectoryScoped()
        const path = `${folder}/app.env`

        const defect = yield* write({ path }, { PORT: '3010', TOKEN: value }).pipe(
          Effect.catchDefect((defect) => Effect.succeed(defect)),
        )

        assert.strictEqual(
          defect,
          'TOKEN: a value that is empty or holds $, ", \\ or a carriage return reads back changed',
        )
        assert.deepStrictEqual(yield* fs.readDirectory(folder), [])
      }).pipe(Effect.provide(BunFileSystem.layer)),
    )

    it.effect('leaves no file behind when interrupted while it writes', () =>
      Effect.gen(function* () {
        const reached = yield* Deferred.make<void>()
        const holdingChmod = Layer.effect(
          FileSystem.FileSystem,
          Effect.gen(function* () {
            const fs = yield* FileSystem.FileSystem
            return FileSystem.FileSystem.of({
              ...fs,
              chmod: () => Deferred.succeed(reached, undefined).pipe(Effect.andThen(Effect.never)),
            })
          }),
        ).pipe(Layer.provide(BunFileSystem.layer))
        const fs = yield* FileSystem.FileSystem
        const folder = yield* fs.makeTempDirectoryScoped()

        const writing = yield* write({ path: `${folder}/app.env` }, { PORT: '3010' }).pipe(
          Effect.provide(holdingChmod),
          Effect.forkChild,
        )
        yield* Deferred.await(reached)
        yield* Fiber.interrupt(writing)

        assert.deepStrictEqual(yield* fs.readDirectory(folder), [])
      }).pipe(Effect.provide(BunFileSystem.layer)),
    )

    it.effect('leaves the file readable and writable by its owner alone', () =>
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem
        const path = `${yield* fs.makeTempDirectoryScoped()}/app.env`

        yield* write({ path }, { PORT: '3010' })

        assert.strictEqual((yield* fs.stat(path)).mode & 0o777, 0o600)
      }).pipe(Effect.provide(BunFileSystem.layer)),
    )

    it.effect('replaces a file whole, keeping neither its lines nor its mode', () =>
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem
        const path = `${yield* fs.makeTempDirectoryScoped()}/app.env`
        yield* fs.writeFileString(path, 'STAGE=app_old\nPORT=3000\n', { mode: 0o644 })

        yield* write({ path }, { PORT: '3010' })

        assert.strictEqual(yield* fs.readFileString(path), 'PORT=3010\n')
        assert.strictEqual((yield* fs.stat(path)).mode & 0o777, 0o600)
      }).pipe(Effect.provide(BunFileSystem.layer)),
    )
  })
})
