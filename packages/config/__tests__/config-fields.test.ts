import { assert, describe, it } from '@effect/vitest'
import {
  Array as Arr,
  Config,
  ConfigProvider,
  Effect,
  Option,
  pipe,
  Record as Rec,
  Redacted,
  Schema,
  SchemaIssue,
} from 'effect'

import { type ConfigEntries, ConfigFields } from '#config/config-fields'

const databaseUrl = 'postgresql://app:0af3@db.example:5432/app?sslmode=verify-full'

/** A declaration as a stage's and a process's are made: optional, required and secret fields. */
const Settings = Schema.Struct({
  STAGE: Schema.OptionFromUndefinedOr(Schema.String),
  PORT: ConfigFields.Port,
  DATABASE_URL: Schema.Redacted(Schema.String),
  DOMAIN: Schema.OptionFromUndefinedOr(Schema.String),
})

const settings = ConfigFields.build(Settings)

/** Reads a refusal's issues as Standard Schema's, each with the path of the field refused. */
const formatIssue = SchemaIssue.makeFormatterStandardSchemaV1()

/** A whole value of `Settings`, with no stage. */
const value: typeof Settings.Type = {
  STAGE: Option.none(),
  PORT: 3010,
  DATABASE_URL: Redacted.make(databaseUrl),
  DOMAIN: Option.some('app.example'),
}

describe('ConfigFields.Port', () => {
  it.effect.each([
    { text: '0' },
    { text: '1' },
    { text: '65535' },
    { text: '65536' },
    { text: 'abc' },
    { text: '3.5' },
    { text: ' 80' },
    { text: '0x10' },
  ])(
    'reads $text as Config.Port does',
    ({ text }) =>
      Effect.gen(function* () {
        const provider = ConfigProvider.fromUnknown({ PORT: text })

        const read = yield* settings.PORT.parse(provider).pipe(Effect.option)

        assert.deepStrictEqual(read, yield* Config.Port('PORT').parse(provider).pipe(Effect.option))
      }),
    { fails: true },
  )
})

describe('ConfigFields.build', () => {
  it.effect.fails('reads a setting from an environment that holds no other', () =>
    Effect.gen(function* () {
      const provider = ConfigProvider.fromUnknown({ PORT: '3010' })

      const port = yield* settings.PORT.parse(provider)

      assert.strictEqual(port, 3010)
    }),
  )

  it.effect.fails(
    "reads a deploy's settings without its stage's: an absent optional one as none, a required one failing",
    () =>
      Effect.gen(function* () {
        const provider = ConfigProvider.fromUnknown({ DOMAIN: 'app.example' })

        const domain = yield* settings.DOMAIN.parse(provider)
        const stage = yield* settings.STAGE.parse(provider)
        const port = yield* settings.PORT.parse(provider).pipe(Effect.flip)

        assert.deepStrictEqual([domain, stage], [Option.some('app.example'), Option.none()])
        assert.instanceOf(port, Config.ConfigError)
        assert.deepStrictEqual(
          Schema.isSchemaError(port.cause)
            ? pipe(
                formatIssue(port.cause.issue).issues,
                Arr.map(({ path }) => path),
              )
            : port.cause,
          [['PORT']],
        )
      }),
  )
})

describe('ConfigFields.buildKeys', () => {
  it.fails('gives each field its key', () => {
    assert.deepStrictEqual(ConfigFields.buildKeys(Settings), {
      STAGE: 'STAGE',
      PORT: 'PORT',
      DATABASE_URL: 'DATABASE_URL',
      DOMAIN: 'DOMAIN',
    })
  })
})

describe('ConfigFields.encode', () => {
  it.effect.fails('keeps a secret a secret and writes an absent setting as no key', () =>
    Effect.gen(function* () {
      const entries: ConfigEntries = yield* ConfigFields.encode(Settings)(value)

      assert.deepStrictEqual(
        Rec.map(entries, (setting) =>
          Redacted.isRedacted(setting) ? { secret: Redacted.value(setting) } : setting,
        ),
        { PORT: '3010', DATABASE_URL: { secret: databaseUrl }, DOMAIN: 'app.example' },
      )
    }),
  )

  it.effect.each([
    { port: 1, text: '1' },
    { port: 65535, text: '65535' },
  ])(
    'encodes the port $port',
    ({ port, text }) =>
      Effect.gen(function* () {
        const entries = yield* ConfigFields.encode(Settings)({ ...value, PORT: port })

        assert.strictEqual(entries.PORT, text)
      }),
    { fails: true },
  )

  it.effect.each([{ port: 0 }, { port: 65536 }])(
    'dies on the port $port, as its codec refuses a value of the type',
    ({ port }) =>
      Effect.gen(function* () {
        const encoded = ConfigFields.encode(Settings)({ ...value, PORT: port })

        const defect = yield* encoded.pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

        assert.isTrue(Schema.isSchemaError(defect))
        assert.deepStrictEqual(
          Schema.isSchemaError(defect)
            ? pipe(
                formatIssue(defect.issue).issues,
                Arr.map(({ path }) => path),
              )
            : defect,
          [['PORT']],
        )
      }),
    { fails: true },
  )
})
