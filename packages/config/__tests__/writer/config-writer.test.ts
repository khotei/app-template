import { BunFileSystem } from '@effect/platform-bun'
import { assert, describe, it } from '@effect/vitest'
import {
  Arbitrary,
  Array as Arr,
  Config,
  ConfigProvider,
  Deferred,
  Effect,
  Exit,
  Fiber,
  FileSystem,
  Layer,
  pipe,
  PlatformError,
  Record as Rec,
  Redacted,
  Ref,
  Schema,
  Struct,
} from 'effect'

import { recordLogs } from '@app-template/packages/testing'

import type { ConfigEntries } from '#config/config-fields'
import { ConfigWriter } from '#config/writer/config-writer'

const databaseUrl = 'postgresql://app:0af3@db.example:5432/app?sslmode=verify-full'

/** What each reader must read back: values a line holds bare, and values it holds in quotes. */
const values = {
  APP_ENV_FILE: '/t/a b/app.env',
  DATABASE_URL: databaseUrl,
  PORT: '3010',
  V_HASH: 'a #b',
  V_LEAD: ' a',
  V_NEWLINE: 'a\nb',
  V_QUOTE: "a'b",
  V_TICK: 'a`b',
}

/** `values`, the database's URL a secret. */
const entries: ConfigEntries = { ...values, DATABASE_URL: Redacted.make(databaseUrl) }

/**
 * Values of the pieces a dotenv reader treats apart, those the writer refuses included: a blank, a
 * quote, a comment, a line that looks like a setting, a line break, a character outside ASCII.
 */
const settingValue = Arbitrary.array(
  Arbitrary.schema(
    Schema.Literals([
      'a',
      '1',
      ' ',
      '\t',
      "'",
      '`',
      '#',
      '=',
      '\n',
      '\nKEY=',
      '\0',
      '\u2028',
      '\uFEFF',
      '🙂',
      '$',
      '"',
      '\\',
      '\r',
    ]),
  ),
  { maxLength: 4 },
).pipe(Arbitrary.map((pieces) => Arr.join(pieces, '')))

/** What Bun, as it starts a process, and Effect read of the file at `path` under `keys`. */
const readBack = Effect.fnUntraced(function* (path: string, keys: ReadonlyArray<string>) {
  const fs = yield* FileSystem.FileSystem
  const text = yield* fs.readFileString(path)
  const script = `console.log(JSON.stringify(Object.fromEntries(${JSON.stringify(keys)}.map((key) => [key, process.env[key]]))))`
  const byBun = yield* Effect.sync(
    () =>
      JSON.parse(
        Bun.spawnSync([process.execPath, `--env-file=${path}`, '-e', script], {
          env: {},
        }).stdout.toString(),
      ) as unknown,
  )
  const byEffect = yield* pipe(
    keys,
    Arr.map((key) => [key, Config.String(key)] as const),
    Rec.fromEntries,
    Config.all,
  ).parse(ConfigProvider.fromDotEnvContents(text))
  return { byBun, byEffect }
})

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

          yield* write({ header: 'Written for stage app_x', path }, entries)

          const listing = yield* fs.readDirectory(folder)
          const text = yield* fs.readFileString(path)
          const read = yield* readBack(path, Struct.keys(values))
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
          assert.deepStrictEqual(read, { byBun: values, byEffect: values })
        }).pipe(Effect.provide(BunFileSystem.layer)),
    )

    it.effect.prop(
      'writes any value it accepts, of the pieces a reader treats apart, as Bun and Effect read it back',
      {
        // A draw of few accepted values is discarded, so each file holds 20 of them or more.
        accepted: Arbitrary.array(settingValue, { minLength: 100 }).pipe(
          Arbitrary.map((drawn) =>
            Arr.filter(drawn, (value) =>
              Exit.isSuccess(Effect.runSyncExit(ConfigWriter.ensureWritable({ V: value }))),
            ),
          ),
          Arbitrary.filter((accepted) => accepted.length >= 20),
        ),
      },
      ({ accepted }) =>
        Effect.gen(function* () {
          const fs = yield* FileSystem.FileSystem
          const path = `${yield* fs.makeTempDirectoryScoped()}/app.env`
          const generated = Rec.fromEntries(
            Arr.map(accepted, (value, index) => [`V_${index}`, value] as const),
          )

          yield* write({ path }, generated)

          assert.deepStrictEqual(yield* readBack(path, Struct.keys(generated)), {
            byBun: generated,
            byEffect: generated,
          })
        }).pipe(Effect.provide(BunFileSystem.layer)),
      // Each run starts a process, Bun's reader, so the runs are few and the values of each many.
      { arbitrary: { runs: 25 } },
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

    it.effect('makes its file at mode 0600, leaving none when interrupted before the rename', () =>
      Effect.gen(function* () {
        const reached = yield* Deferred.make<string>()
        const holdingChmod = Layer.effect(
          FileSystem.FileSystem,
          Effect.gen(function* () {
            const fs = yield* FileSystem.FileSystem
            return FileSystem.FileSystem.of({
              ...fs,
              chmod: (path) => Deferred.succeed(reached, path).pipe(Effect.andThen(Effect.never)),
            })
          }),
        ).pipe(Layer.provide(BunFileSystem.layer))
        const fs = yield* FileSystem.FileSystem
        const folder = yield* fs.makeTempDirectoryScoped()

        const writing = yield* write({ path: `${folder}/app.env` }, { PORT: '3010' }).pipe(
          Effect.provide(holdingChmod),
          Effect.forkChild,
        )
        const temporary = yield* Deferred.await(reached)
        const { mode } = yield* fs.stat(temporary)
        yield* Fiber.interrupt(writing)

        assert.strictEqual(mode & 0o777, 0o600)
        assert.deepStrictEqual(yield* fs.readDirectory(folder), [])
      }).pipe(Effect.provide(BunFileSystem.layer)),
    )

    it.effect('removes its temporary file once the write an interrupt met has ended', () =>
      Effect.gen(function* () {
        const calls = yield* Ref.make<
          ReadonlyArray<{ readonly call: 'removed' | 'written'; readonly path: string }>
        >([])
        const reached = yield* Deferred.make<void>()
        const release = yield* Deferred.make<void>()
        const holdingWrite = FileSystem.layerNoop({
          remove: (path) => Ref.update(calls, (all) => Arr.append(all, { call: 'removed', path })),
          writeFileString: (path) =>
            Deferred.succeed(reached, undefined).pipe(
              Effect.andThen(Deferred.await(release)),
              Effect.andThen(
                Ref.update(calls, (all) => Arr.append(all, { call: 'written', path })),
              ),
            ),
        })

        const writing = yield* write({ path: 'app.env' }, { PORT: '3010' }).pipe(
          Effect.provide(holdingWrite),
          Effect.forkChild,
        )
        yield* Deferred.await(reached)
        const interrupting = yield* Fiber.interrupt(writing).pipe(
          Effect.forkChild({ startImmediately: true }),
        )
        yield* Deferred.succeed(release, undefined)
        yield* Fiber.join(interrupting)

        const made = yield* Ref.get(calls)
        assert.deepStrictEqual(
          Arr.map(made, ({ call }) => call),
          ['written', 'removed'],
        )
        assert.strictEqual(made[1]?.path, made[0]?.path)
      }),
    )

    it.effect('warns of a temporary file it could not remove, failing with its own error', () => {
      const { logs, layer: logger } = recordLogs()
      return Effect.gen(function* () {
        const refuse = (method: string) =>
          PlatformError.systemError({ _tag: 'PermissionDenied', method, module: 'FileSystem' })
        const chmodRefused = refuse('chmod')
        const removeRefused = refuse('remove')

        const error = yield* write({ path: 'app.env' }, { PORT: '3010' }).pipe(
          Effect.provide(
            FileSystem.layerNoop({
              chmod: () => Effect.fail(chmodRefused),
              remove: () => Effect.fail(removeRefused),
              writeFileString: () => Effect.void,
            }),
          ),
          Effect.flip,
        )

        assert.strictEqual(error, chmodRefused)
        assert.deepStrictEqual(
          Arr.map(logs, (line) => Struct.pick(line, ['level', 'message'])),
          [{ level: 'Warn', message: 'temporary settings file not removed' }],
        )
        assert.strictEqual(logs[0]?.error, removeRefused)
      }).pipe(Effect.provide(logger))
    })

    it.effect('warns of nothing when its temporary file was never made', () => {
      const { logs, layer: logger } = recordLogs()
      return Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem
        const folder = yield* fs.makeTempDirectoryScoped()

        const error = yield* write({ path: `${folder}/absent/app.env` }, { PORT: '3010' }).pipe(
          Effect.flip,
        )

        assert.instanceOf(error.reason, PlatformError.SystemError)
        assert.deepStrictEqual(Struct.pick(error.reason, ['_tag', 'method']), {
          _tag: 'NotFound',
          method: 'writeFile',
        })
        assert.isTrue(String(error.reason.pathOrDescriptor).startsWith(`${folder}/absent/app.env.`))
        assert.deepStrictEqual(logs, [])
      }).pipe(Effect.provide([BunFileSystem.layer, logger]))
    })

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
