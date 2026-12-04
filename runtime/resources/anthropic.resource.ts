import * as AWS from '@alchemy.run/aws'
import { RuntimeContext } from 'alchemy/RuntimeContext'
import { ConfigProvider, Effect, Layer, Redacted } from 'effect'

import { anthropicApiKey } from '@app-template/kernel/config'

/**
 * Anthropic's key in Secrets Manager, its value the deployer's `ANTHROPIC_API_KEY`. The stack
 * yields it before the Lambdas that read it: the props are read only where it is first yielded, and
 * a setting an init reads at the plan becomes its Lambda's environment, above `bind({ env })`, and
 * fails the deploy where it is missing (Alchemy's config hook,
 * `repos/alchemy/packages/alchemy/src/Platform.ts:612-633`). A Lambda reads no props.
 */
export const AnthropicApiKey = AWS.SecretsManager.Secret(
  'anthropic-api-key',
  Effect.suspend(() =>
    globalThis.__ALCHEMY_RUNTIME__
      ? Effect.succeed({})
      : anthropicApiKey.pipe(
          Effect.map((secretString) => ({ secretString })),
          // Resource props fail with nothing; a missing key dies naming it.
          Effect.orDie,
        ),
  ),
)

/**
 * `ANTHROPIC_API_KEY` for what a Lambda's init builds over it, from the secret over a
 * `GetSecretValue` binding, read once per environment where it runs; provided over the init's
 * settings, so the config hook never sees the read. At the deploy the init only binds and asks
 * no model, so the key is empty there.
 */
export const AnthropicApiKeyFromSecret = Layer.unwrap(
  Effect.gen(function* () {
    const secret = yield* AnthropicApiKey
    const getSecretValue = yield* AWS.SecretsManager.GetSecretValue(secret)

    const apiKey = globalThis.__ALCHEMY_RUNTIME__
      ? yield* getSecretValue().pipe(
          Effect.map(({ SecretString }) =>
            Redacted.isRedacted(SecretString) ? Redacted.value(SecretString) : SecretString,
          ),
          Effect.orDie,
          // The init runs in its environment's runtime context, which the binding's read needs.
          Effect.provide(RuntimeContext.phantom),
        )
      : ''
    // An empty string kept as a value, as a missing one falls through to the config hook: at the
    // deploy it would bind the key; in a Lambda, a secret with no value fails the init on it.
    const keyProvider = ConfigProvider.fromUnknown(
      { ANTHROPIC_API_KEY: apiKey },
      { preserveEmptyStrings: true },
    )
    return ConfigProvider.layerAdd(keyProvider, { asPrimary: true })
  }),
).pipe(Layer.provide(AWS.SecretsManager.GetSecretValueHttp))
