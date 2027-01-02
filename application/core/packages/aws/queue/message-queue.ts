import { SQSService } from '@effect-aws/client-sqs'

import {
  Cause,
  type Config,
  Context,
  type Duration,
  Effect,
  Layer,
  Redacted,
  Schema,
  type Types,
} from 'effect'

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
   * Sends `message`, encoded by its schema, to the queue; a send that fails or dies is logged under
   * the queue's name and the message's fields, and a refused one fails with its `QueueError`.
   */
  readonly send: (message: A) => Effect.Effect<void, QueueError>
}

/** A host's send of one body to one queue. */
export type SendBody = (body: string) => Effect.Effect<void, QueueError>

/** The statics a queue's class carries beside its key, as `MessageQueue.Class` builds them. */
export interface QueueStatics<
  Name extends string,
  S extends QueueMessageSchema,
> extends QueueDelivery {
  readonly queueName: Name
  readonly message: S
}

/**
 * Any queue's class, as `MessageQueue.Class` declares one, as far as a list reads it, as Effect's
 * `Layer.Any` is any layer, so a list of queues of different messages is one type, and a list
 * reads each queue's own through its element's type.
 */
export interface QueueClass extends QueueDelivery {
  readonly queueName: string
  readonly message: QueueMessageSchema
  /** The key of the service the class is, and that service, which an app's context requires. */
  readonly key: string
  readonly Identifier: unknown
}

/** The message of the queue `K`. */
export type MessageOf<K extends QueueClass> = K['message']['Type']

/** The services of the queues `Q` lists: their senders, one per queue. */
export type QueueServices<Q extends ReadonlyArray<QueueClass>> = Q[number]['Identifier']

/** The codec of a message's body: its schema's JSON form, as a string. */
const buildBodyCodec = <S extends QueueMessageSchema>(message: S) =>
  Schema.fromJsonString(Schema.toCodecJson(message))

/**
 * Typed SQS queues, each declared as a class (`MessageQueue.Class`) that carries its one message's
 * schema and its delivery, modelled on Effect's `PersistedQueue.make({ name, schema })` and on its
 * `Context.Service` classes: the class is the key of its send, which a module yields. An app lists
 * its queues with `Queues.make`, which derives the hosts' sends, the handlers' poll and Lambda,
 * and the stack's resources from the list.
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
      { message, ...delivery }: Types.Simplify<QueueDelivery & { readonly message: S }>,
    ) =>
      Object.assign(
        Context.Service<Self, QueueSend<S['Type']>>()(
          `@app-template/application/core/packages/aws/queue/MessageQueue/${name}`,
        ),
        { message, queueName: name, ...delivery } satisfies QueueStatics<Name, S>,
      )
  }

  /**
   * The SQS client a process sends and polls over, at the address, region and credentials of
   * `config`, read as it is built.
   *
   * WORKAROUND(no issue): floci's queue URLs are https and its endpoint http, so the client sends
   * to the endpoint, not the URL's host; it goes when floci's URLs name its endpoint.
   */
  static readonly layerClientFromConfig = (
    config: Config.Config<
      Types.Simplify<
        Required<Pick<SQSService.Config, 'endpoint' | 'region'>> & {
          readonly credentials: {
            readonly accessKeyId: string
            readonly secretAccessKey: Redacted.Redacted
          }
        }
      >
    >,
  ): Layer.Layer<SQSService, Config.ConfigError> =>
    config.pipe(
      Effect.map(({ credentials, ...settings }) =>
        SQSService.layer({
          ...settings,
          credentials: {
            accessKeyId: credentials.accessKeyId,
            secretAccessKey: Redacted.value(credentials.secretAccessKey),
          },
          useQueueUrlAsEndpoint: false,
        }),
      ),
      Layer.unwrap,
    )

  /**
   * The services of `queues`, each built by `build`, one context entry per queue under its class's
   * key, as `RpcGroup.toHandlers` puts a handler per rpc: typed once, by the queues' classes, as a
   * list of keys of different services has no one type `Context.make` could check.
   */
  static readonly layerSends = <const Q extends ReadonlyArray<QueueClass>, E, R>(
    queues: Q,
    build: (queue: Q[number]) => Effect.Effect<QueueSend<never>, E, R>,
  ) =>
    Layer.effectContext(
      Effect.forEach(
        queues,
        (queue: Q[number]) =>
          build(queue).pipe(Effect.map((service) => [queue.key, service] as const)),
        { concurrency: 1 },
      ).pipe(Effect.map((entries) => Context.makeUnsafe<QueueServices<Q>>(new Map(entries)))),
    )

  /** `queue`'s send over a host's send of one body, which encodes and logs as `send` says. */
  static readonly buildSend = <K extends QueueClass>(
    queue: K,
    sendBody: SendBody,
  ): QueueSend<MessageOf<K>> => {
    const encode = SchemaCodec.encode(buildBodyCodec(queue.message))
    return {
      send: Effect.fn('MessageQueue.send')(
        (message: MessageOf<K>) => encode(message),
        Effect.flatMap((body) => sendBody(body)),
        Effect.tapCause((cause) => Effect.logError('message not queued', cause)),
        (sent, message) => Effect.annotateLogs(sent, { queue: queue.queueName, ...message }),
      ),
    }
  }

  /**
   * `queue`'s run of `handle` on each record of a batch: a record whose body does not decode, or
   * whose handler dies, is reported failed, so the queue delivers it again, and the others are
   * acknowledged (`batchItemFailures`). A handler settles every error of its work or dies: one
   * that fails fails typecheck.
   */
  static readonly buildConsume = <K extends QueueClass, R>(
    queue: K,
    handle: (message: MessageOf<K>) => Effect.Effect<unknown, never, R>,
  ) => {
    const decode = Schema.decodeEffect(buildBodyCodec(queue.message))
    // A defect becomes a failure, so its record is reported as an undecoded body's is.
    const run = Effect.fnUntraced(
      function* (record: SqsEvent['Records'][number]) {
        const message = yield* decode(record.body).pipe(
          Effect.tapError((error) =>
            Effect.logError('queue message does not decode', Cause.fail(error)),
          ),
        )
        return yield* handle(message).pipe(
          Effect.tapCause((cause) => Effect.logError('queue message failed', cause)),
          Effect.sandbox,
        )
      },
      (handled, record) =>
        handled.pipe(
          Effect.mapError(() => ({ itemIdentifier: record.messageId })),
          Effect.annotateLogs({ queueMessageId: record.messageId }),
        ),
    )

    return (event: SqsEvent): Effect.Effect<SqsBatchResponse, never, R> =>
      Effect.partition(event.Records, (record) => run(record), { concurrency: 'unbounded' }).pipe(
        Effect.map(([, batchItemFailures]) => ({ batchItemFailures })),
        Effect.annotateLogs({ queue: queue.queueName }),
      )
  }
}
