import { ConfigProvider, Console, Effect, Layer } from 'effect'
import { Command } from 'effect/cli'
import { FetchHttpClient } from 'effect/http'

import type { LlmPrice } from '@app-template/application/usage/domain'
import { AppEnv, appEnvFilePath } from '@app-template/kernel/config'

import { AppEnvMissingError } from '#scripts/scripts-app-env'

const readAppEnv = ConfigProvider.fromDotEnv({ path: appEnvFilePath }).pipe(
  Effect.catchReason('PlatformError', 'NotFound', () => Effect.fail(new AppEnvMissingError())),
)

const describePrice = (price: LlmPrice) =>
  `${price.model}: input ${price.inputNanousd}, cache write ${price.cacheWriteNanousd}, cache read ${price.cacheReadNanousd}, output ${price.outputNanousd} nanousd a token`

export const refreshLlmPrice = Command.make('refresh-llm-price', {}, () =>
  Effect.gen(function* () {
    // Imported here alone, so every other command starts without the data layer and its driver.
    const { LlmPricePageClient, RefreshLlmPriceUseCase } = yield* Effect.promise(
      () => import('@app-template/application/usage'),
    )
    const { DatabaseClient } = yield* Effect.promise(() => import('@app-template/kernel/data'))

    const RefreshLlmPriceProcess = RefreshLlmPriceUseCase.layer.pipe(
      Layer.provide(LlmPricePageClient.layer),
      Layer.provide([DatabaseClient.layer, FetchHttpClient.layer]),
      Layer.provide(DatabaseClient.layerClientFromUrl(AppEnv.config.DATABASE_URL)),
      Layer.provide(ConfigProvider.layer(readAppEnv)),
    )

    const { created, updated } = yield* Effect.gen(function* () {
      const refreshes = yield* RefreshLlmPriceUseCase
      return yield* refreshes.refresh()
    }).pipe(Effect.provide(RefreshLlmPriceProcess))

    yield* Effect.forEach(created, (price) => Console.log(`created ${describePrice(price)}`), {
      concurrency: 1,
      discard: true,
    })
    yield* Effect.forEach(updated, (price) => Console.log(`updated ${describePrice(price)}`), {
      concurrency: 1,
      discard: true,
    })
    if (created.length + updated.length === 0) yield* Console.log('unchanged')
  }),
).pipe(
  Command.withDescription(
    "Store the prices Anthropic's pricing page lists for the app's models in the tree's stage's llm_prices",
  ),
)
