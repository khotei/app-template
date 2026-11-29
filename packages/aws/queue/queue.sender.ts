import { SQSService } from '@effect-aws/client-sqs'
import { Context, Effect, Layer, type Schema } from 'effect'
import { HttpTraceContext } from 'effect/http'

import { SchemaCodec } from '@app-template/packages/schema'

import { QueueClient } from '#aws/queue/queue.client'
import { type QueueDefinition, QueueMessage } from '#aws/queue/queue-definition'
import { QueueError } from '#aws/queue/queue-error'

/** A message as SQS takes it, but its queue: the encoded body and the sender's trace. */
export interface QueueSendRequest {
  readonly MessageBody: string
  readonly MessageAttributes: {
    readonly traceparent: { readonly DataType: 'String'; readonly StringValue: string | undefined }
  }
}

/** How a message reaches the queue a definition names, by SQS's URL or by a binding. */
export type QueueTransport = (
  queue: string,
  request: QueueSendRequest,
) => Effect.Effect<unknown, QueueError>

export class QueueSender extends Context.Service<
  QueueSender,
  {
    /**
     * Sends `message`, encoded by the definition's schema, to the definition's queue, with the
     * current trace as its `traceparent` attribute, so its consumer runs in the same trace.
     */
    readonly send: <A, I>(
      definition: QueueDefinition<Schema.Codec<A, I>>,
      message: A,
    ) => Effect.Effect<void, QueueError>
  }
>()('@app-template/packages/aws/queue/QueueSender', {
  make: (transport: QueueTransport) =>
    Effect.succeed({
      send: Effect.fn('QueueSender.send')(function* <A, I>(
        definition: QueueDefinition<Schema.Codec<A, I>>,
        message: A,
      ) {
        const body = yield* SchemaCodec.encode(QueueMessage.buildCodec(definition))(message)
        const span = yield* Effect.currentSpan.pipe(Effect.orDie)
        const { traceparent } = HttpTraceContext.toHeaders(span)
        yield* transport(definition.name, {
          MessageBody: body,
          MessageAttributes: { traceparent: { DataType: 'String', StringValue: traceparent } },
        })
      }),
    }),
}) {
  /** Over SQS by queue URL; `buildName` turns a definition's name into its queue's. */
  static readonly layer = (
    buildName: (name: string) => string,
  ): Layer.Layer<QueueSender, never, SQSService> =>
    Layer.effect(
      this,
      Effect.gen(function* () {
        const sqs = yield* SQSService
        const client = yield* QueueClient

        return yield* QueueSender.make((queue, request) =>
          client
            .getUrl(buildName(queue))
            .pipe(
              Effect.flatMap((QueueUrl) =>
                sqs
                  .sendMessage({ QueueUrl, ...request })
                  .pipe(Effect.mapError((cause) => new QueueError({ cause }))),
              ),
            ),
        )
      }),
    ).pipe(Layer.provide(QueueClient.layer))
}
