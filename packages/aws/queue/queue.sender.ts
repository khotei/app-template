import { SQSService } from '@effect-aws/client-sqs'
import { type Context, Effect, Layer, type Schema } from 'effect'

import { SchemaCodec } from '@app-template/packages/schema'

import { QueueClient } from '#aws/queue/queue.client'
import { type QueueDefinition, QueueMessage } from '#aws/queue/queue-definition'
import { QueueError } from '#aws/queue/queue-error'

/** A message as SQS takes it, but its queue: the encoded body. */
export interface QueueSendRequest {
  readonly MessageBody: string
}

/** How a message reaches its queue: by SQS's URL, or by a binding to the queue. */
export type QueueTransport = (request: QueueSendRequest) => Effect.Effect<unknown, QueueError>

/**
 * What a layer reads of the key of a module's service that sends one queue's messages, beside
 * the key itself: that queue's definition, as the key's static `queue`. The definition's schema
 * is the one of the messages the service's shape takes, which the key's declaration keeps, as a
 * type over the module's keys cannot.
 */
export interface QueueSenderKey<Name extends string = string> {
  readonly queue: QueueDefinition<Schema.Codec<unknown>> & { readonly name: Name }
}

/** The send of one queue's messages, the shape of a module's service per queue. */
export class QueueSender<A> {
  private constructor(
    /** Sends `message`, encoded by its queue's schema, to that queue. */
    readonly send: (message: A) => Effect.Effect<void, QueueError>,
  ) {}

  /** The sender of `definition`'s messages, each encoded body handed to `transport`. */
  static make<A, I>(
    definition: QueueDefinition<Schema.Codec<A, I>>,
    transport: QueueTransport,
  ): QueueSender<A> {
    const encode = SchemaCodec.encode(QueueMessage.buildCodec(definition))
    return new QueueSender(
      Effect.fn('QueueSender.send')(function* (message: A) {
        const body = yield* encode(message)
        yield* transport({ MessageBody: body })
      }),
    )
  }

  /** `key`'s service over SQS, to the queue named `queue`, by its URL. */
  static layerSqs<Key extends QueueSenderKey>(
    key: Key & Context.Key<unknown, QueueSender<never>>,
    queue: string,
  ): Layer.Layer<Context.Service.Identifier<Key>, never, SQSService> {
    return Layer.effect(
      key,
      Effect.gen(function* () {
        const sqs = yield* SQSService
        const client = yield* QueueClient

        return QueueSender.make(key.queue, (request) =>
          client
            .getUrl(queue)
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
}
