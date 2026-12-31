import { S3Service } from '@effect-aws/client-s3'
import { SQSService } from '@effect-aws/client-sqs'
import { inject } from 'vitest'

import { Layer } from 'effect'

import { e2eRegion } from '#testing/aws/e2e/aws.test-util'

declare module 'vitest' {
  export interface ProvidedContext {
    readonly awsEndpoint: string
  }
}

const credentials = { accessKeyId: 'test', secretAccessKey: 'test' } as const

const buildClientOptions = () => ({
  credentials,
  endpoint: inject('awsEndpoint'),
  region: e2eRegion,
})

/** A test client: SQS on the e2e run's floci. */
export const SqsClientTest = Layer.suspend(() => SQSService.layer(buildClientOptions()))

/**
 * A test client: S3 on the e2e run's floci, addressing buckets by path, so presigned URLs carry its
 * host.
 */
export const S3ClientTest = Layer.suspend(() =>
  S3Service.layer({ ...buildClientOptions(), forcePathStyle: true }),
)
