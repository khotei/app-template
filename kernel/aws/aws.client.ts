import { S3Service } from '@effect-aws/client-s3'
import { SQSService } from '@effect-aws/client-sqs'
import { Config, type Context, Effect, Layer, Option } from 'effect'

import { type AwsClientConfig, awsClientConfig, awsConfig } from '@app-template/kernel/config'
import {
  QueueReceiver,
  type QueueSender,
  type QueueSenderKey,
  QueueUrl,
  type QueueWorker,
  SqsQueueSender,
} from '@app-template/packages/aws/queue'
import { S3Bucket } from '@app-template/packages/aws/s3'

import { type QueueName, resources } from '#kernel/aws/resources/resources'
import { ResourceName } from '#kernel/aws/resources/resources-naming'

/** The URL of the queue named `queue`, from the variable `QueueUrl.buildKey` names. */
const queueUrl = (queue: string) => Config.String(QueueUrl.buildKey(queue))

const buildClientOptions = ({ region, endpoint }: AwsClientConfig) => ({
  region,
  ...Option.match(endpoint, {
    onNone: () => ({}),
    onSome: (url) => ({ endpoint: String(url) }),
  }),
})

/** With an endpoint set, addresses buckets by path, so presigned URLs carry that endpoint's host. */
const S3ServiceFromConfig: Layer.Layer<S3Service, Config.ConfigError> = awsClientConfig.pipe(
  Effect.map((config) =>
    S3Service.layer({
      ...buildClientOptions(config),
      forcePathStyle: Option.isSome(config.endpoint),
    }),
  ),
  Layer.unwrap,
)

/** The SQS client of the configured region and endpoint. */
export const SqsServiceFromConfig: Layer.Layer<SQSService, Config.ConfigError> =
  awsClientConfig.pipe(
    Effect.map((config) => SQSService.layer(buildClientOptions(config))),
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

  /**
   * `key`'s service, to the queue at the URL its setting names (`queueUrl`), over the `SQSService`
   * in context: a process the stack runs outside its Lambdas is given the URL of each queue
   * Alchemy named.
   */
  static readonly layerUrl = <Key extends QueueSenderKey<QueueName>>(
    key: Key & Context.Key<unknown, QueueSender<never>>,
  ): Layer.Layer<Context.Service.Identifier<Key>, Config.ConfigError, SQSService> =>
    queueUrl(key.queue.name).pipe(
      Effect.map((url) => SqsQueueSender.layerUrl(key, url)),
      Layer.unwrap,
    )
}

/** A process's queue workers, each fed by `QueueReceiver.poll` on its queue of the stage. */
export class StageQueueReceiver {
  /**
   * Runs `worker` on each batch of its queue at the URL its setting names (`queueUrl`), over the
   * `SQSService` in context, until a receive fails: a process the stack runs outside its Lambdas
   * is given the URL of each queue Alchemy named.
   */
  static readonly pollUrl = <R>(worker: QueueWorker<QueueName, R>) =>
    queueUrl(worker.queue).pipe(Effect.flatMap((url) => QueueReceiver.poll(url, worker.consume)))
}
