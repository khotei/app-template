import { Array as Arr, Cause, Effect, Layer, Record, Schema } from 'effect'

import { type QueueDefinition, QueueMessage } from '#aws/queue/queue-definition'

const SqsRecord = Schema.Struct({ messageId: Schema.String, body: Schema.String })

type SqsRecord = typeof SqsRecord.Type

/** The event an SQS event source mapping invokes a function with, as far as the worker reads it. */
export const SqsEvent = Schema.Struct({ Records: Schema.Array(SqsRecord) })

export type SqsEvent = typeof SqsEvent.Type

/**
 * The partial-batch response an SQS event source mapping reads: the records it lists are
 * redelivered after their visibility, and dead-lettered after the queue's `maxReceiveCount`; the
 * others are acknowledged.
 */
export interface SqsBatchResponse {
  readonly batchItemFailures: Array<{ readonly itemIdentifier: string }>
}

/** A message's definition on its queue, as an event or a job carries it. */
interface QueueMessageClass<Name extends string, A, I> {
  readonly queue: QueueDefinition<Schema.Codec<A, I>> & { readonly name: Name }
}

/** A queue's message, told apart from the queue's other messages by its `_tag`. */
type TaggedMessage = { readonly _tag: string }

/** An event's class, as `Schema.TaggedClass` declares it: its instances and its tag's schema. */
interface TaggedMessageClass<A extends TaggedMessage> {
  readonly Type: A
  readonly fields: { readonly _tag: { readonly schema: { readonly literal: A['_tag'] } } }
}

/** One event's handler, by its class's tag, as `QueueConsumer.on` builds it. */
export interface QueueHandler<A extends TaggedMessage, R> {
  readonly tag: A['_tag']
  readonly handle: (message: A) => Effect.Effect<unknown, unknown, R>
}

/** Any event's handler, whatever event and services it has. */
interface AnyHandler {
  readonly tag: string
  readonly handle: (message: never) => Effect.Effect<unknown, unknown, unknown>
}

/** The tags of the events `H` handles. */
type HandledTag<H extends ReadonlyArray<AnyHandler>> = H[number]['tag']

/** The tags `H` handles more than once. */
type RepeatedTag<H extends ReadonlyArray<AnyHandler>> = H extends readonly [
  infer First extends AnyHandler,
  ...infer Rest extends ReadonlyArray<AnyHandler>,
]
  ? (First['tag'] extends HandledTag<Rest> ? First['tag'] : never) | RepeatedTag<Rest>
  : never

/**
 * The tags whose handler in `H` takes a message the queue's event of that tag is not, as a class
 * of another shape under the same tag declares it.
 */
type MismatchedTag<
  A extends TaggedMessage,
  H extends ReadonlyArray<AnyHandler>,
> = H[number] extends infer Handler
  ? Handler extends { readonly tag: infer Tag; readonly handle: (message: infer M) => unknown }
    ? [Extract<A, { readonly _tag: Tag }>] extends [M]
      ? never
      : Tag
    : never
  : never

/**
 * `handlers` as given when they are one per event of the queue, else with the events that break it
 * named: an event of the queue with no handler, which would be acknowledged unrun, an event the
 * queue does not carry, an event handled twice, an event whose handler takes another shape.
 */
type OnePerEvent<A extends TaggedMessage, H extends ReadonlyArray<AnyHandler>> = H &
  // A tag of any string names no event to require.
  ([Exclude<A['_tag'], HandledTag<H>>] extends [never]
    ? unknown
    : string extends A['_tag']
      ? unknown
      : { readonly missing: Exclude<A['_tag'], HandledTag<H>> }) &
  ([Exclude<HandledTag<H>, A['_tag']>] extends [never]
    ? unknown
    : { readonly notOnQueue: Exclude<HandledTag<H>, A['_tag']> }) &
  ([RepeatedTag<H>] extends [never] ? unknown : { readonly repeated: RepeatedTag<H> }) &
  ([MismatchedTag<A, H>] extends [never] ? unknown : { readonly mismatched: MismatchedTag<A, H> })

/** The services a handler reads, the union of each member's when `H` is a union of handlers. */
type HandlerServices<H> = H extends QueueHandler<infer _A, infer R> ? R : never

/** A queue's handlers, one per event of the queue, each run on every message of its event. */
export class QueueConsumer<Name extends string, R> {
  private constructor(
    /** The name of the queue it reads. */
    readonly queue: Name,
    /**
     * Runs on each record's message the handler of its event and reports each record whose body
     * does not decode, whose event has no handler or whose handler failed or died.
     */
    readonly consume: (event: SqsEvent) => Effect.Effect<SqsBatchResponse, never, R>,
  ) {}

  /**
   * `consumer`'s run on each event an event source delivers, over the services `layer` builds once,
   * on the current scope, as a host's init does before its first event: the queue's analogue of
   * `HttpRouter.toHttpEffect`.
   */
  static readonly toHandler = Effect.fnUntraced(function* <Name extends string, R, E, RIn>(
    consumer: QueueConsumer<Name, R>,
    layer: Layer.Layer<R, E, RIn>,
  ) {
    const services = yield* Layer.build(layer)
    return (event: SqsEvent) => consumer.consume(event).pipe(Effect.provideContext(services))
  })

  /** `handle` as the handler of the event `event` declares, by the class's tag. */
  static on<A extends TaggedMessage, R>(
    event: TaggedMessageClass<A>,
    handle: (message: A) => Effect.Effect<unknown, unknown, R>,
  ): QueueHandler<A, R> {
    return { tag: event.fields._tag.schema.literal, handle }
  }

  /**
   * The worker of the queue `message` is defined on, with one handler per event of the queue
   * (`QueueConsumer.on`); its logs carry the queue's name as `queue` and a message's tag as `event`.
   */
  static make<
    Name extends string,
    A extends TaggedMessage,
    I,
    const H extends ReadonlyArray<AnyHandler>,
  >(
    message: QueueMessageClass<Name, A, I>,
    handlers: OnePerEvent<A, H>,
  ): QueueConsumer<Name, HandlerServices<H[number]>>
  static make<Name extends string, A extends TaggedMessage, I, R>(
    message: QueueMessageClass<Name, A, I>,
    handlers: ReadonlyArray<QueueHandler<A, R>>,
  ): QueueConsumer<Name, R> {
    const decode = Schema.decodeEffect(QueueMessage.buildCodec(message.queue))
    // By any tag: a schema whose tag is a wider type decodes one no handler takes.
    const handlersByTag: Record.ReadonlyRecord<
      string,
      (message: A) => Effect.Effect<unknown, unknown, R>
    > = Record.fromEntries(Arr.map(handlers, ({ tag, handle }) => [tag, handle]))

    // A defect becomes a failure, so its record is reported as a failed handler's is.
    const runHandler = (body: A) =>
      Record.get(handlersByTag, body._tag).pipe(
        Effect.fromOption,
        Effect.tapError(() => Effect.logError('queue message has no handler')),
        Effect.flatMap((handle) =>
          handle(body).pipe(
            Effect.tapCause((cause) => Effect.logError('queue message failed', cause)),
            Effect.sandbox,
          ),
        ),
        Effect.annotateLogs({ event: body._tag }),
      )

    const run = (record: SqsRecord) =>
      decode(record.body).pipe(
        Effect.tapError((error) =>
          Effect.logError('queue message does not decode', Cause.fail(error)),
        ),
        Effect.flatMap((body) => runHandler(body)),
        Effect.mapError(() => ({ itemIdentifier: record.messageId })),
        Effect.annotateLogs({ queueMessageId: record.messageId }),
      )

    return new QueueConsumer(message.queue.name, (event) =>
      Effect.partition(event.Records, (record) => run(record), { concurrency: 'unbounded' }).pipe(
        Effect.map(([, batchItemFailures]) => ({ batchItemFailures })),
        Effect.annotateLogs({ queue: message.queue.name }),
      ),
    )
  }
}
