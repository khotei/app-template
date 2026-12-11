import type { Queue as SqsQueue } from '@alchemy.run/aws/SQS/Queue'
import type { QueueEventSource } from '@alchemy.run/aws/SQS/QueueEventSource'
import {
  Array as Arr,
  Cause,
  Context,
  Effect,
  Layer,
  pipe,
  Record,
  Schema,
  type Scope,
} from 'effect'

import { SchemaCodec } from '@app-template/packages/schema'

import { Queue } from '#aws/queue/queue'
import { QueueError } from '#aws/queue/queue-error'
import type { QueueMessageClass } from '#aws/queue/queue-message'
import type { SqsBatchResponse, SqsEvent } from '#aws/queue/sqs-event'

/** The service of a module's messages: each sent to its own class's queue. */
export interface MessageQueueShape<M> {
  /**
   * Sends `message`, encoded by its class, to its class's queue; a send the queue refuses is
   * logged under the queue's name and the message's fields, and fails with its `QueueError`.
   */
  readonly send: (message: M) => Effect.Effect<void, QueueError>
}

/** One message's handler, as `MessageQueue.on` builds it. */
export interface MessageQueueHandler<C extends QueueMessageClass, R> {
  readonly message: C
  readonly handle: (message: C['Type']) => Effect.Effect<unknown, never, R>
}

/** A queue's run of its message's handler on each batch an event source or a poll delivers. */
export interface MessageQueueConsumer<R> {
  readonly message: QueueMessageClass
  /**
   * Runs the handler on each record's message and reports each record whose body does not decode
   * or whose handler died.
   */
  readonly consume: (event: SqsEvent) => Effect.Effect<SqsBatchResponse, never, R>
}

/** Any message's handler, whatever message and services it has. */
interface AnyHandler {
  readonly message: QueueMessageClass
  readonly handle: (message: never) => Effect.Effect<unknown, unknown, unknown>
}

/** The classes `H` handles. */
type HandledMessage<H extends ReadonlyArray<AnyHandler>> = H[number]['message']

/** The members of `L` listed more than once, by `key`. */
type Repeated<L extends ReadonlyArray<unknown>> = L extends readonly [
  infer First,
  ...infer Rest extends ReadonlyArray<unknown>,
]
  ? (First extends Rest[number] ? First : never) | Repeated<Rest>
  : never

/** The queue names of the classes `L` lists. */
type QueueNames<L extends ReadonlyArray<QueueMessageClass>> = {
  readonly [K in keyof L]: L[K]['queue']['name']
}

/** `messages` as given when no two share a queue, else with the shared names named. */
type OneQueueEach<L extends ReadonlyArray<QueueMessageClass>> = L &
  ([Repeated<QueueNames<L>>] extends [never]
    ? unknown
    : { readonly sharedQueue: Repeated<QueueNames<L>> })

/** The handled classes of `H`, in order. */
type HandledMessages<H extends ReadonlyArray<AnyHandler>> = {
  readonly [K in keyof H]: H[K]['message']
}

/**
 * `handlers` as given when they are one per message `L` lists, else with the messages that break
 * it named: a listed message with no handler, whose queue nothing would read, a message the list
 * lacks, a message handled twice.
 */
type OnePerMessage<
  L extends ReadonlyArray<QueueMessageClass>,
  H extends ReadonlyArray<AnyHandler>,
> = H &
  ([Exclude<L[number], HandledMessage<H>>] extends [never]
    ? unknown
    : { readonly missing: Exclude<L[number], HandledMessage<H>> }) &
  ([Exclude<HandledMessage<H>, L[number]>] extends [never]
    ? unknown
    : { readonly unlisted: Exclude<HandledMessage<H>, L[number]> }) &
  ([Repeated<HandledMessages<H>>] extends [never]
    ? unknown
    : { readonly repeated: Repeated<HandledMessages<H>> })

/** The services a handler reads, the union of each member's when `H` is a union of handlers. */
type HandlerServices<H> = H extends MessageQueueHandler<infer _C, infer R> ? R : never

/** The codec of a message's body: its class's JSON form, as a string. */
const buildCodec = (message: QueueMessageClass) =>
  Schema.fromJsonString(Schema.toCodecJson(message))

/** `handler`'s run on each batch of its message's queue. */
const buildConsumer = <R>({ message, handle }: MessageQueueHandler<QueueMessageClass, R>) => {
  const decode = Schema.decodeEffect(buildCodec(message))

  // A defect becomes a failure, so its record is reported as a failed handler's is.
  const run = (record: SqsEvent['Records'][number]) =>
    decode(record.body).pipe(
      Effect.tapError((error) =>
        Effect.logError('queue message does not decode', Cause.fail(error)),
      ),
      Effect.flatMap((body) =>
        handle(body).pipe(
          Effect.tapCause((cause) => Effect.logError('queue message failed', cause)),
          Effect.sandbox,
        ),
      ),
      Effect.mapError(() => ({ itemIdentifier: record.messageId })),
      Effect.annotateLogs({ queueMessageId: record.messageId }),
    )

  const consume = (event: SqsEvent) =>
    Effect.partition(event.Records, (record) => run(record), { concurrency: 'unbounded' }).pipe(
      Effect.map(([, batchItemFailures]) => ({ batchItemFailures })),
      Effect.annotateLogs({ queue: message.queue.name }),
    )
  return { message, consume } satisfies MessageQueueConsumer<R>
}

/**
 * The queue at the level of typed messages, over a `Queue`: one message, one queue, its class's
 * (`QueueMessage`), its two sides in order. Its send side, `of`, gives a module the service that
 * sends its messages. Its receive side gives the worker each message's handler (`on`), the
 * consumer of each message's queue by the queue's name (`consumers`), and their run on a process
 * (`poll`) or a Lambda (`subscriber`).
 */
export class MessageQueue {
  /**
   * The service that sends each message `messages` lists to its class's queue, through the
   * `Queue` in context: its `send` takes those messages alone, and two messages on one queue
   * fail typecheck. The service's key names the queues, so two modules' services never share one.
   */
  static of<const L extends ReadonlyArray<QueueMessageClass>>(messages: OneQueueEach<L>) {
    type Message = L[number]['Type']
    const names = Arr.map(messages, (message) => message.queue.name)
    const key = Context.Service<MessageQueueShape<Message>>(
      `@app-template/packages/aws/queue/MessageQueue<${Arr.join(names, ',')}>`,
    )

    const make = Effect.gen(function* () {
      const queue = yield* Queue
      const encoders = new Map(
        Arr.map(messages, (message) => [
          message as unknown,
          { name: message.queue.name, encode: SchemaCodec.encode(buildCodec(message)) },
        ]),
      )

      // A message's class is its key: its instance's constructor, as `new` and a decode build it.
      const encoderOf = (message: Message) => encoders.get(message.constructor)

      const send = Effect.fn('MessageQueue.send')(
        function* (message: Message) {
          const encoder = yield* pipe(encoderOf(message), Effect.fromNullishOr, Effect.orDie)
          const body = yield* encoder.encode(message)
          yield* queue.send(encoder.name, body)
        },
        Effect.tapError((error) => Effect.logError('message not queued', Cause.fail(error))),
        (sent, message) =>
          Effect.annotateLogs(sent, { queue: encoderOf(message)?.name, ...message }),
      )
      return { send } satisfies MessageQueueShape<Message>
    })

    return Object.assign(key, {
      messages: messages as L,
      layer: Layer.effect(key, make),
    })
  }

  /**
   * `handle` as the handler of the message `message` declares, entered by its class: it settles
   * every error of its work or dies, so a handler that fails fails typecheck.
   */
  static on<C extends QueueMessageClass, R>(
    message: C,
    handle: (message: C['Type']) => Effect.Effect<unknown, never, R>,
  ): MessageQueueHandler<C, R> {
    return { message, handle }
  }

  /**
   * The consumer of each queue `messages` lists, by the queue's name, each running its message's
   * one handler (`MessageQueue.on`); two listed messages on one queue, a listed message with no
   * handler, an unlisted one or one handled twice fails typecheck.
   */
  static consumers<
    const L extends ReadonlyArray<QueueMessageClass>,
    const H extends ReadonlyArray<AnyHandler>,
  >(
    messages: OneQueueEach<L>,
    handlers: OnePerMessage<L, H>,
  ): ReadonlyMap<string, MessageQueueConsumer<HandlerServices<H[number]>>>
  static consumers<R>(
    _messages: ReadonlyArray<QueueMessageClass>,
    handlers: ReadonlyArray<MessageQueueHandler<QueueMessageClass, R>>,
  ): ReadonlyMap<string, MessageQueueConsumer<R>> {
    return new Map(
      Arr.map(handlers, (handler) => [handler.message.queue.name, buildConsumer(handler)]),
    )
  }

  /**
   * Polls each consumer's queue at its URL in `queueUrls`, by the queue's name, all at once
   * (`Queue.poll` per queue), over the services `layer` builds once, so the queues share them
   * (one database pool for all). A queue `queueUrls` lacks fails it with a `QueueError` before any poll.
   */
  static readonly poll = Effect.fnUntraced(function* <R, E, RIn>(
    consumers: ReadonlyMap<string, MessageQueueConsumer<R>>,
    {
      queueUrls,
      layer,
    }: {
      readonly queueUrls: Record.ReadonlyRecord<string, string>
      readonly layer: Layer.Layer<R, E, RIn>
    },
  ) {
    const polls = yield* Effect.forEach(consumers, ([name, { consume }]) =>
      Record.get(queueUrls, name).pipe(
        Effect.fromOption(() => new QueueError({ cause: `no URL for the queue ${name}` })),
        Effect.map((url) => Queue.poll(url, consume)),
      ),
    )
    return yield* Effect.all(polls, { concurrency: 'unbounded', discard: true }).pipe(
      Effect.provide(layer),
    )
  })

  /**
   * The subscribe of `consumers`, which subscribes the consumer of `message`'s queue to `queue`,
   * the resource that queue is, one message per invocation, as a Lambda's timeout retries its
   * whole batch, over the services `layer` builds once per environment, on the scope of the host's
   * init (`Queue.subscribe`). Bound to `consumers` first, so its `layer` is checked against the
   * services their handlers read. A message `consumers` lacks dies: `MessageQueue.consumers` gives
   * every listed one its consumer.
   */
  static subscriber<R>(consumers: ReadonlyMap<string, MessageQueueConsumer<R>>) {
    return Effect.fnUntraced(function* <E, RIn, RQueue>(
      message: QueueMessageClass,
      {
        queue,
        layer,
      }: {
        readonly queue: Effect.Effect<SqsQueue, never, RQueue>
        readonly layer: Layer.Layer<R, E, RIn>
      },
    ): Effect.fn.Return<void, E, QueueEventSource | RQueue | RIn | Scope.Scope> {
      const { consume } = yield* pipe(
        consumers.get(message.queue.name),
        Effect.fromNullishOr,
        Effect.orDie,
      )
      const services = yield* Layer.build(layer)
      return yield* Queue.subscribe(
        queue,
        (event) => consume(event).pipe(Effect.provideContext(services)),
        { batchSize: 1 },
      )
    })
  }
}
