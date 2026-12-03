import { SQSService } from '@effect-aws/client-sqs'
import { Cause, Config, Context, Effect, Layer, type Schema, String as Str } from 'effect'

import { SchemaCodec } from '@app-template/packages/schema'

import { type QueueDefinition, QueueMessage } from '#aws/queue/queue-definition'
import { QueueError } from '#aws/queue/queue-error'

/** The service of one event's queue. */
interface EventQueueShape<A> {
  /**
   * Sends `event`, encoded by its queue's schema; a send SQS refuses is logged under the queue's
   * name and the event's fields, and fails with its `QueueError`.
   */
  readonly send: (event: A) => Effect.Effect<void, QueueError>
}

/**
 * The base class of one event's queue, declared as
 * `class <Event>Queue extends EventQueue<<Event>Queue>()(key, { name, schema })`: a service whose
 * `send` puts the event on the queue, its static `queue` the definition a `QueueWorker` decodes
 * the queue's records by, and its `layer` the send over the `SQSService` in context, to the URL
 * its setting `<NAME>_QUEUE_URL` holds (`chat-initialized`'s is `CHAT_INITIALIZED_QUEUE_URL`).
 *
 * The event's fields go into the logs, so an event carries ids, never a user's text.
 */
export const EventQueue =
  <Self>() =>
  <const Name extends string, A extends object, I>(
    key: string,
    queue: QueueDefinition<Schema.Codec<A, I>> & { readonly name: Name },
  ): Context.ServiceClass<Self, string, EventQueueShape<A>> & {
    readonly queue: typeof queue
    readonly layer: Layer.Layer<Self, Config.ConfigError, SQSService>
  } => {
    const encode = SchemaCodec.encode(QueueMessage.buildCodec(queue))

    const make = Effect.gen(function* () {
      const sqs = yield* SQSService
      const QueueUrl = yield* Config.String(`${Str.constantCase(queue.name)}_QUEUE_URL`)

      const send = Effect.fn('EventQueue.send', { attributes: { queue: queue.name } })(
        function* (event: A) {
          const MessageBody = yield* encode(event)
          yield* sqs
            .sendMessage({ QueueUrl, MessageBody })
            .pipe(Effect.mapError((cause) => new QueueError({ cause })))
        },
        Effect.tapError((error) => Effect.logError('event not queued', Cause.fail(error))),
        (sent, event) => Effect.annotateLogs(sent, { queue: queue.name, ...event }),
      )

      return { send }
    })

    return class extends Context.Service<Self, EventQueueShape<A>>()(key) {
      static readonly queue = queue
      static readonly layer = Layer.effect(this, make)
    }
  }
