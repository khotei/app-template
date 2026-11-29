import type * as AWS from '@alchemy.run/aws'
import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Ref } from 'effect'

import type { SqsEvent } from '@app-template/packages/aws/queue'

import { buildMessagesHandler } from '#deployment/queue/queue-consumer.layer'

const traceparent = '00-0af7651916cd43dd8448eb211c80319c-b7ad6b7169203331-01'

/** A record as Alchemy's receive loop builds it from a received message. */
const record: AWS.SQS.SQSRecord = {
  messageId: 'a',
  receiptHandle: 'handle-a',
  body: '{"ping":"ok"}',
  attributes: {
    ApproximateReceiveCount: '1',
    SentTimestamp: '1764421200000',
    SenderId: 'AKIAEXAMPLE',
    ApproximateFirstReceiveTimestamp: '1764421200001',
  },
  messageAttributes: { traceparent: { dataType: 'String', stringValue: traceparent } },
  md5OfBody: 'e3b0c44298fc1c149afbf4c8996fb924',
  eventSource: 'aws:sqs',
  eventSourceARN: 'arn:aws:sqs:us-east-1:000000000000:pings',
  awsRegion: 'us-east-1',
}

describe('buildMessagesHandler', () => {
  it.effect("hands the queue's handler Alchemy's batch as the consumer's event", () =>
    Effect.gen(function* () {
      const seen = yield* Ref.make<ReadonlyArray<SqsEvent>>([])
      const handle = buildMessagesHandler((event) =>
        Ref.update(seen, Arr.append(event)).pipe(Effect.as({ batchItemFailures: [] })),
      )

      const response = yield* handle({ Records: [record] })

      assert.deepStrictEqual(response, { batchItemFailures: [] })
      assert.deepStrictEqual(yield* Ref.get(seen), [
        {
          Records: [
            {
              messageId: 'a',
              body: '{"ping":"ok"}',
              eventSourceARN: 'arn:aws:sqs:us-east-1:000000000000:pings',
              messageAttributes: { traceparent: { stringValue: traceparent } },
            },
          ],
        },
      ])
    }),
  )
})
