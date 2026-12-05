import * as AWS from '@alchemy.run/aws'
import { RuntimeContext } from 'alchemy/RuntimeContext'
import { Config, ConfigProvider, Effect, Layer, Redacted } from 'effect'

import { EffectClass } from '#runtime/resources/effect-class'

/**
 * The base class of a setting kept as a Secrets Manager secret, declared as
 * `class <Name> extends ConfigSecret(id, variable) {}` (`EffectClass`): `yield* <Name>` declares
 * the secret, its value the deployer's `variable`. The stack yields it before the Lambdas that
 * read it: the props are read only where it is first yielded, and a setting an init reads at the
 * plan becomes its Lambda's environment, above `bind({ env })`, and fails the deploy where it is
 * missing (Alchemy's config hook, `repos/alchemy/packages/alchemy/src/Platform.ts:612-633`). A
 * Lambda reads no props. Its static `layerConfig` hands a Lambda's init the setting.
 */
export const ConfigSecret = <const Id extends string>(id: Id, variable: string) => {
  const secret = AWS.SecretsManager.Secret(
    id,
    Effect.suspend(() =>
      globalThis.__ALCHEMY_RUNTIME__
        ? Effect.succeed({})
        : Config.Redacted(variable).pipe(
            Effect.map((secretString) => ({ secretString })),
            // Resource props fail with nothing; a missing setting dies naming it.
            Effect.orDie,
          ),
    ),
  )

  /**
   * `variable` for what a Lambda's init builds over it, from the secret over a `GetSecretValue`
   * binding, read once per environment where it runs; provided over the init's settings, so the
   * config hook never sees the read. At the deploy the init only binds and uses no setting, so
   * the value is empty there.
   */
  const layerConfig = Layer.unwrap(
    Effect.gen(function* () {
      const getSecretValue = yield* AWS.SecretsManager.GetSecretValue(yield* secret)

      const value = globalThis.__ALCHEMY_RUNTIME__
        ? yield* getSecretValue().pipe(
            Effect.map(({ SecretString }) =>
              Redacted.isRedacted(SecretString) ? Redacted.value(SecretString) : SecretString,
            ),
            Effect.orDie,
            // The init runs in its environment's runtime context, which the binding's read needs.
            Effect.provide(RuntimeContext.phantom),
          )
        : ''
      // An empty string kept as a value, as a missing one falls through to the config hook: at
      // the deploy it would bind the setting; in a Lambda, a secret with no value fails the init
      // on it.
      const provider = ConfigProvider.fromUnknown(
        { [variable]: value },
        { preserveEmptyStrings: true },
      )
      return ConfigProvider.layerAdd(provider, { asPrimary: true })
    }),
  ).pipe(Layer.provide(AWS.SecretsManager.GetSecretValueHttp))

  return EffectClass(`ConfigSecret<${id}>`, secret, { layerConfig })
}
