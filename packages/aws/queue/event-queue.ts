import { SQSService } from '@effect-aws/client-sqs'
import { Cause, type Config, Context, Effect, Layer, type Schema } from 'effect'

import { SchemaCodec } from '@app-template/packages/schema'

import { type QueueDefinition, QueueMessage } from '#aws/queue/queue-definition'
import { QueueError } from '#aws/queue/queue-error'

/** The service of a queue of events. */
export interface EventQueueShape<A> {
  /**
   * Sends `event`, encoded by its queue's schema; a send SQS refuses is logged under the queue's
   * name and the event's fields, and fails with its `QueueError`.
   */
  readonly send: (event: A) => Effect.Effect<void, QueueError>
}

/**
 * Puts an encoded event on a queue; its failure, whatever it is, becomes the cause of the send's
 * `QueueError`.
 */
type SendBody = (MessageBody: string) => Effect.Effect<unknown, unknown>

/**
 * The base class of a queue of events, declared as
 * `class <Name>Queue extends EventQueue<<Name>Queue>()(key, { name, schema })`, its schema one
 * event or a union of tagged events: a service whose `send` puts an event on the queue, its static `queue` the definition a `QueueWorker` decodes
 * the queue's records by, its `layer` the send over the `SQSService` in context to the queue at
 * the URL given, its `layerConfig` the same send to the URL its config names, read as the layer is
 * built, and its `layerOver` the send through the function given, which takes the encoded event: a
 * root that reaches the queue another way passes its own.
 *
 * The class's type keeps `key` as its literal: queues of the same events have services of one
 * shape, so the key alone tells them apart, and a root that leaves one out fails
 * typecheck.
 *
 * The event's fields go into the logs, so an event carries ids, never a user's text.
 */
export const EventQueue =
  <Self>() =>
  <Key extends string, const Name extends string, A extends object, I>(
    key: Key,
    queue: QueueDefinition<Schema.Codec<A, I>> & { readonly name: Name },
  ): Context.ServiceClass<Self, Key, EventQueueShape<A>> & {
    readonly queue: typeof queue
    readonly layer: (queueUrl: string) => Layer.Layer<Self, never, SQSService>
    readonly layerConfig: (
      queueUrl: Config.Config<string>,
    ) => Layer.Layer<Self, Config.ConfigError, SQSService>
    readonly layerOver: (sendBody: SendBody) => Layer.Layer<Self>
  } => {
    const encode = SchemaCodec.encode(QueueMessage.buildCodec(queue))

    const makeOver = (sendBody: SendBody): EventQueueShape<A> => ({
      send: Effect.fn('EventQueue.send', { attributes: { queue: queue.name } })(
        function* (event: A) {
          const MessageBody = yield* encode(event)
          yield* sendBody(MessageBody).pipe(Effect.mapError((cause) => new QueueError({ cause })))
        },
        Effect.tapError((error) => Effect.logError('event not queued', Cause.fail(error))),
        (sent, event) => Effect.annotateLogs(sent, { queue: queue.name, ...event }),
      ),
    })

    const make = Effect.fnUntraced(function* (queueUrl: string) {
      const sqs = yield* SQSService

      return makeOver((MessageBody) => sqs.sendMessage({ QueueUrl: queueUrl, MessageBody }))
    })

    return class extends Context.Service<Self, EventQueueShape<A>>()(key) {
      static readonly queue = queue
      static readonly layer = (queueUrl: string) => Layer.effect(this, make(queueUrl))
      static readonly layerConfig = (queueUrl: Config.Config<string>) =>
        Layer.effect(this, Effect.flatMap(queueUrl, make))
      static readonly layerOver = (sendBody: SendBody) => Layer.succeed(this, makeOver(sendBody))
    }
  }
