import { SQSService } from '@effect-aws/client-sqs'
import { Cause, Context, type Duration, Effect, Layer, Schema } from 'effect'

import { SchemaCodec } from '@app-template/packages/schema'

import type { QueueError } from '#aws/queue/queue-error'
import type { SqsBatchResponse, SqsEvent } from '#aws/queue/sqs-event'

/** How a queue delivers a message it holds. */
export interface QueueDelivery {
  /** How long a delivered message stays hidden before the queue delivers it again. */
  readonly visibilityTimeout: Duration.Duration
  /** How many times a message is delivered unacknowledged before its dead-letter queue takes it. */
  readonly maxReceiveCount: number
}

/** A message's schema: a class of ids, coded as JSON, reading no service. */
export type QueueMessageSchema = Schema.Codec<object, unknown>

/** A queue's service, which its class is the key of: the send of its message. */
export interface QueueSend<A> {
  /**
   * Sends `message`, encoded by its schema, to the queue; a send the queue refuses is logged under
   * the queue's name and the message's fields, and fails with its `QueueError`.
   */
  readonly send: (message: A) => Effect.Effect<void, QueueError>
}

/** A host's send of one body to one queue. */
type SendBody = (body: string) => Effect.Effect<void, QueueError>

/** A queue's run of its listener on each batch an event source or a poll delivers. */
type Consume = (event: SqsEvent) => Effect.Effect<SqsBatchResponse>

/** The listener of the queue `Name`, as `QueueListener` names it. */
export interface Listener<Name extends string> {
  readonly _: unique symbol
  readonly queue: Name
}

/**
 * The service of the queue `Name`'s listener, as its `listen` provides it: a poll or a subscribe
 * requires one per queue it runs, as `RpcServer` requires one handler per rpc, so a queue with no
 * listener fails typecheck. Distributes over a union of names, one service each.
 */
export type QueueListener<Name extends string> = Name extends string ? Listener<Name> : never

/**
 * The key of the listener of the queue `name`: each queue's own, as `Rpc`'s handler key is its
 * tag's, so no code looks a listener up by a queue's name; tests read a listener by it.
 */
export const listenerKey = <Name extends string>(name: Name) =>
  Context.Service<QueueListener<Name>, Consume>(`@app-template/packages/aws/queue/Listener/${name}`)

/** The codec of a message's body: its schema's JSON form, as a string. */
const buildBodyCodec = <S extends QueueMessageSchema>(message: S) =>
  Schema.fromJsonString(Schema.toCodecJson(message))

/**
 * The listener's run of `handle` on each record of a batch: a record whose body does not decode,
 * or whose handler dies, is reported failed, so the queue delivers it again, and the others are
 * acknowledged (`batchItemFailures`).
 */
const buildConsume = <A, R>(
  name: string,
  decode: (body: string) => Effect.Effect<A, Schema.SchemaError>,
  handle: (message: A) => Effect.Effect<unknown, never, R>,
) => {
  // A defect becomes a failure, so its record is reported as an undecoded body's is.
  const run = (record: SqsEvent['Records'][number]) =>
    decode(record.body).pipe(
      Effect.tapError((error) =>
        Effect.logError('queue message does not decode', Cause.fail(error)),
      ),
      Effect.flatMap((message) =>
        handle(message).pipe(
          Effect.tapCause((cause) => Effect.logError('queue message failed', cause)),
          Effect.sandbox,
        ),
      ),
      Effect.mapError(() => ({ itemIdentifier: record.messageId })),
      Effect.annotateLogs({ queueMessageId: record.messageId }),
    )

  return (event: SqsEvent) =>
    Effect.partition(event.Records, run, { concurrency: 'unbounded' }).pipe(
      Effect.map(([, batchItemFailures]) => ({ batchItemFailures })),
      Effect.annotateLogs({ queue: name }),
    )
}

/** The statics a queue's class carries beside its key, as `MessageQueue.Class` builds them. */
export interface QueueStatics<Name extends string, A> extends QueueDelivery {
  readonly queueName: Name
  readonly message: Schema.Codec<A, unknown>
  /**
   * The Layer of the queue's listener: `handle` on each message the queue delivers, over the
   * services it reads, captured as the Layer is built, so the queues of a process share one build
   * of them; each batch runs in its run's own scope, log annotations and span. A handler settles
   * every error of its work or dies: one that fails fails typecheck.
   */
  listen<R>(
    handle: (message: A) => Effect.Effect<unknown, never, R>,
  ): Layer.Layer<QueueListener<Name>, never, R>
  /** The queue's service over a host's send of one body, which encodes and logs as `send` says. */
  buildSend(sendBody: SendBody): QueueSend<A>
}

/**
 * Any queue's class, as `MessageQueue.Class` declares one, as far as a host reads it, as Effect's
 * `Layer.Any` is any layer: each member in the variance that every queue's class satisfies, so a
 * list of queues of different messages is one type, and a host reads each queue's own through `Q`.
 */
export interface QueueClass extends QueueDelivery {
  readonly queueName: string
  readonly message: QueueMessageSchema
  /** The key of the service the class is, and that service, which an app's context requires. */
  readonly key: string
  readonly Identifier: unknown
  buildSend(sendBody: SendBody): QueueSend<never>
}

/** The statics of the queue `name` of `message`. */
const buildStatics = <const Name extends string, S extends QueueMessageSchema>(
  name: Name,
  { message, ...delivery }: { readonly message: S } & QueueDelivery,
): QueueStatics<Name, S['Type']> => {
  const codec = buildBodyCodec(message)
  const encode = SchemaCodec.encode(codec)
  const decode = Schema.decodeEffect(codec)

  const buildSend = (sendBody: SendBody) => ({
    send: Effect.fn('MessageQueue.send')(
      function* (message: S['Type']) {
        const body = yield* encode(message)
        yield* sendBody(body)
      },
      Effect.tapError((error) => Effect.logError('message not queued', Cause.fail(error))),
      (sent, message) => Effect.annotateLogs(sent, { queue: name, ...message }),
    ),
  })

  const listen = <R>(handle: (message: S['Type']) => Effect.Effect<unknown, never, R>) =>
    Layer.effect(
      listenerKey(name),
      Effect.gen(function* () {
        const services = yield* Effect.context<R>()
        const consume = buildConsume(name, decode, handle)
        // The run's own context wins: its scope, log annotations and span, never the build's.
        return (event: SqsEvent) =>
          Effect.updateContext(consume(event), (run: Context.Context<never>) =>
            Context.merge(services, run),
          )
      }),
    )

  return {
    queueName: name,
    message,
    ...delivery,
    listen,
    buildSend,
  }
}

/** The services of the queues `Q` lists: their senders, one per queue. */
export type QueueServices<Q extends ReadonlyArray<QueueClass>> = Q[number]['Identifier']

/**
 * The services of `queues`, each built by `build`, one context entry per queue under its class's
 * key, as `RpcGroup.toHandlers` puts a handler per rpc: typed once, by the queues' classes, as a
 * list of keys of different services has no one type `Context.make` could check.
 */
export const layerQueues = <const Q extends ReadonlyArray<QueueClass>, E, R>(
  queues: Q,
  build: (queue: Q[number]) => Effect.Effect<QueueSend<never>, E, R>,
) =>
  Layer.effectContext(
    Effect.forEach(queues, (queue: Q[number]) =>
      build(queue).pipe(Effect.map((service) => [queue.key, service] as const)),
    ).pipe(Effect.map((entries) => Context.makeUnsafe<QueueServices<Q>>(new Map(entries)))),
  )

/**
 * Typed SQS queues, each declared as a class (`MessageQueue.Class`) that carries its one message's
 * schema and its delivery, modelled on Effect's `PersistedQueue.make({ name, schema })` and on its
 * `Context.Service` classes: the class is the key of its send, which a module yields, and `listen`
 * gives it its listener. An app lists its queues with `Queues.make`, which derives the hosts'
 * sends, the handlers' poll and Lambda, and the stack's resources from the list.
 */
export class MessageQueue {
  /**
   * The base class of the queue `name`, declared as `class <Name>Queue extends
   * MessageQueue.Class<<Name>Queue>()('<name>', { message, visibilityTimeout, maxReceiveCount })
   * {}`; renaming a queue makes a new one. Its message's fields go into the logs, so a message
   * carries ids, never a user's text.
   */
  static Class<Self>() {
    return <const Name extends string, S extends QueueMessageSchema>(
      // A `string` name is refused: a list tells its queues apart by their names' literals.
      name: string extends Name ? never : Name,
      options: { readonly message: S } & QueueDelivery,
    ) =>
      Object.assign(
        Context.Service<Self, QueueSend<S['Type']>>()(
          `@app-template/packages/aws/queue/MessageQueue/${name}`,
        ),
        buildStatics(name, options),
      )
  }

  /**
   * The SQS client a process sends and polls over, which reads its address, region and
   * credentials from the environment.
   *
   * WORKAROUND(no issue): floci's queue URLs are https and its endpoint http, so the client sends
   * to the endpoint, not the URL's host; it goes when floci's URLs name its endpoint.
   */
  static readonly layerClient = SQSService.layer({ useQueueUrlAsEndpoint: false })
}
