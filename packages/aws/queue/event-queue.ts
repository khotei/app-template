import { Cause, Context, Effect, Layer, type Schema } from 'effect'

import { SchemaCodec } from '@app-template/packages/schema'

import { QueueSender } from '#aws/queue/queue.sender'
import { type QueueDefinition, QueueMessage } from '#aws/queue/queue-definition'
import type { QueueError } from '#aws/queue/queue-error'

/** The service of a queue of events. */
export interface EventQueueShape<A> {
  /**
   * Sends `event`, encoded by its queue's schema; a send the queue refuses is logged under the
   * queue's name and the event's fields, and fails with its `QueueError`.
   */
  readonly send: (event: A) => Effect.Effect<void, QueueError>
}

/**
 * The base class of a queue of events, declared as
 * `class <Name>Queue extends EventQueue<<Name>Queue>()(key, { name, schema })`, its schema one
 * event or a union of tagged events: a service whose `send` puts an event on the queue, its static
 * `queue` the definition a `QueueConsumer` decodes the queue's records by, its `layer` the send
 * through the `QueueSender` in context, to the queue by its name.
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
    readonly layer: Layer.Layer<Self, never, QueueSender>
  } => {
    const encode = SchemaCodec.encode(QueueMessage.buildCodec(queue))

    const make = Effect.gen(function* () {
      const sender = yield* QueueSender

      const send = Effect.fn('EventQueue.send', { attributes: { queue: queue.name } })(
        function* (event: A) {
          const body = yield* encode(event)
          yield* sender.send(queue.name, body)
        },
        Effect.tapError((error) => Effect.logError('event not queued', Cause.fail(error))),
        (sent, event) => Effect.annotateLogs(sent, { queue: queue.name, ...event }),
      )
      return { send } satisfies EventQueueShape<A>
    })

    return class extends Context.Service<Self, EventQueueShape<A>>()(key) {
      static readonly queue = queue
      static readonly layer = Layer.effect(this, make)
    }
  }
