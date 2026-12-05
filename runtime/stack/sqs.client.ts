import { SQSService } from '@effect-aws/client-sqs'
import { type Config, Effect, Layer, Option } from 'effect'

import { awsClientConfig } from '@app-template/kernel/config'

/** The SQS client of the configured region, and of the endpoint when one is set (floci). */
export const SqsServiceFromConfig: Layer.Layer<SQSService, Config.ConfigError> =
  awsClientConfig.pipe(
    Effect.map(({ region, endpoint }) =>
      SQSService.layer({
        region,
        ...Option.match(endpoint, {
          onNone: () => ({}),
          onSome: (url) => ({ endpoint: String(url) }),
        }),
      }),
    ),
    Layer.unwrap,
  )
