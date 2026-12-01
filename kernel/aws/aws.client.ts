import { S3Service } from '@effect-aws/client-s3'
import type { SQSService } from '@effect-aws/client-sqs'
import { type Config, type Context, Effect, Layer, Option } from 'effect'

import { type AwsConfig, awsConfig } from '@app-template/kernel/config'
import {
  type QueueSender,
  type QueueSenderKey,
  SqsQueueSender,
} from '@app-template/packages/aws/queue'
import { S3Bucket } from '@app-template/packages/aws/s3'

import { type QueueName, resources } from '#kernel/aws/resources/resources'
import { ResourceName } from '#kernel/aws/resources/resources-naming'

const buildClientOptions = ({ region, endpoint }: AwsConfig) => ({
  region,
  ...Option.match(endpoint, {
    onNone: () => ({}),
    onSome: (url) => ({ endpoint: String(url) }),
  }),
})

/** With an endpoint set, addresses buckets by path, so presigned URLs carry that endpoint's host. */
const S3ServiceFromConfig: Layer.Layer<S3Service, Config.ConfigError> = awsConfig.pipe(
  Effect.map((config) =>
    S3Service.layer({
      ...buildClientOptions(config),
      forcePathStyle: Option.isSome(config.endpoint),
    }),
  ),
  Layer.unwrap,
)

/** `S3Bucket` on the attachments bucket of the configured stage, over the `S3Service` in context. */
export const S3BucketOfStage: Layer.Layer<S3Bucket, Config.ConfigError, S3Service> = awsConfig.pipe(
  Effect.map(({ stage }) =>
    S3Bucket.layer({ bucket: ResourceName.build(stage, resources.buckets.attachments.name) }),
  ),
  Layer.unwrap,
)

export const S3BucketFromConfig: Layer.Layer<S3Bucket, Config.ConfigError> = S3BucketOfStage.pipe(
  Layer.provide(S3ServiceFromConfig),
)

/** A module's queue senders over SQS, each to its queue of the configured stage, by its URL. */
export class StageQueueSender {
  /** `key`'s service, over the `SQSService` in context. */
  static readonly layer = <Key extends QueueSenderKey<QueueName>>(
    key: Key & Context.Key<unknown, QueueSender<never>>,
  ): Layer.Layer<Context.Service.Identifier<Key>, Config.ConfigError, SQSService> =>
    awsConfig.pipe(
      Effect.map(({ stage }) =>
        SqsQueueSender.layer(key, ResourceName.build(stage, key.queue.name)),
      ),
      Layer.unwrap,
    )
}
