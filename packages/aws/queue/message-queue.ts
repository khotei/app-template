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

/**
 * A module's queue messages under its id, each on its own queue: what `MessageQueue.of` sends and
 * `MessageQueue.handlers` handles, as an `HttpApiGroup` is a module's endpoints.
 */
export interface QueueGroup<
  Id extends string = string,
  L extends ReadonlyArray<QueueMessageClass> = ReadonlyArray<QueueMessageClass>,
> {
  readonly id: Id
  readonly messages: L
}

/**
 * The service of a group's handlers, by the group's id, as `MessageQueue.handlers` provides it:
 * a poll requires one per group of its contract, as an `HttpApi` requires each group's.
 */
export interface QueueGroupService<Id extends string> {
  readonly _: unique symbol
  readonly id: Id
}

/** A queue's run of its message's handler on each batch an event source or a poll delivers. */
export type QueueConsumer = (event: SqsEvent) => Effect.Effect<SqsBatchResponse>

/** One message's handler, as `QueueHandlers.handle` takes it. */
export interface QueueHandler<C extends QueueMessageClass, R> {
  readonly message: C
  // A method, so a handler of one message's class stands for any message's.
  handle(message: C['Type']): Effect.Effect<unknown, never, R>
}

/** The brand of the handlers `MessageQueue.handlers` hands its callback, as Effect's `Handlers`. */
const QueueHandlersTypeId = '~@app-template/packages/aws/queue/QueueHandlers'

/**
 * The handlers of a group's messages, one per message, that `MessageQueue.handlers` hands its
 * callback; `Handled` grows by one class per `handle`, `R` by the services its handler reads.
 * Branded, so a list built by hand, past `handle`'s checks, fails typecheck.
 */
export interface QueueHandlers<
  L extends ReadonlyArray<QueueMessageClass>,
  Handled extends L[number] = never,
  R = never,
> {
  readonly [QueueHandlersTypeId]: typeof QueueHandlersTypeId
  readonly handlers: ReadonlyArray<QueueHandler<Handled, R>>
  /**
   * Adds `handle` as the handler of `message`, entered by its class: a message of another group,
   * one handled already, or a handler that fails fails typecheck, as it settles every error of
   * its work or dies.
   */
  handle<C extends Exclude<L[number], Handled>, R1>(
    message: C,
    handle: (message: C['Type']) => Effect.Effect<unknown, never, R1>,
  ): QueueHandlers<L, Handled | C, R | R1>
}

/** A group's handlers Layer, carrying its group, as `MessageQueue.handlers` builds it. */
export type QueueGroupLayer<
  Id extends string,
  L extends ReadonlyArray<QueueMessageClass>,
  E,
  R,
> = Layer.Layer<QueueGroupService<Id>, E, R> & { readonly group: QueueGroup<Id, L> }

/** The name of each queue of the classes `L` lists. */
type QueueName<L extends ReadonlyArray<QueueMessageClass>> = L[number]['queue']['name']

/** An `A` by the queue name of each class `L` lists: every name a key, none other. */
type ByQueue<L extends ReadonlyArray<QueueMessageClass>, A> = {
  readonly [Name in QueueName<L>]: A
}

/**
 * The app's queue messages, every group's, flat, with the groups they came in and their queues'
 * names: `MessageQueue.contract` builds it.
 */
export type QueueContract<G extends ReadonlyArray<QueueGroup>> = ReadonlyArray<
  G[number]['messages'][number]
> & {
  readonly groups: G
  readonly names: ReadonlyArray<QueueName<G[number]['messages']>>
}

/** The members of `L` listed more than once. */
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

/** The messages of the groups `G` lists, in order. */
type GroupsMessages<G extends ReadonlyArray<QueueGroup>> = G extends readonly [
  infer First extends QueueGroup,
  ...infer Rest extends ReadonlyArray<QueueGroup>,
]
  ? readonly [...First['messages'], ...GroupsMessages<Rest>]
  : readonly []

/** The ids of the groups `G` lists. */
type GroupIds<G extends ReadonlyArray<QueueGroup>> = { readonly [K in keyof G]: G[K]['id'] }

/**
 * `groups` as given when no two share an id or a queue, else with the shared ids and names
 * named.
 */
type OneGroupEach<G extends ReadonlyArray<QueueGroup>> = G &
  ([Repeated<GroupIds<G>>] extends [never]
    ? unknown
    : { readonly sharedId: Repeated<GroupIds<G>> }) &
  ([Repeated<QueueNames<GroupsMessages<G>>>] extends [never]
    ? unknown
    : { readonly sharedQueue: Repeated<QueueNames<GroupsMessages<G>>> })

/** `handlers` as given when every message of `L` has its handler, else with the missing named. */
type EveryMessageHandled<L extends ReadonlyArray<QueueMessageClass>, Handled> = [
  Exclude<L[number], Handled>,
] extends [never]
  ? unknown
  : { readonly missing: Exclude<L[number], Handled> }

/** The service of each group's handlers that `G` lists, one per group. */
type GroupServices<G extends ReadonlyArray<QueueGroup>> = {
  readonly [K in keyof G]: QueueGroupService<G[K]['id']>
}[number]

/** `handlers` as given when each group of `G` is among the `Ids` they handle, else with the missing. */
type EveryGroupHandled<G extends ReadonlyArray<QueueGroup>, Ids extends string> = [
  Exclude<G[number]['id'], Ids>,
] extends [never]
  ? unknown
  : { readonly missing: Exclude<G[number]['id'], Ids> }

/**
 * A group's handlers Layer, of the group `Id`, failing with `E`, requiring `R`: `subscriber` reads
 * each of its list as one over the union of the list's services and errors, so groups that read
 * different leaves pass together.
 */
type AnyGroupLayer<R, Id extends string = string, E = never> = Layer.Layer<never, E, R> & {
  readonly group: QueueGroup<Id>
}

/** The codec of a message's body: its class's JSON form, as a string. */
const buildCodec = (message: QueueMessageClass) =>
  Schema.fromJsonString(Schema.toCodecJson(message))

/** The key of the service of the group `id`'s handlers. */
const buildGroupKey = <Id extends string>(id: Id) =>
  Context.Service<QueueGroupService<Id>, ReadonlyMap<string, QueueConsumer>>(
    `@app-template/packages/aws/queue/QueueGroup/${id}`,
  )

/**
 * The consumers of `group`'s queues in `services`, or a defect that names the group whose
 * handlers' Layer is missing, as `HttpApiBuilder.layer` names a group not provided.
 */
const getGroupConsumers = (services: Context.Context<never>, group: QueueGroup) =>
  // biome-ignore lint/plugin: names the group whose handlers are missing, as HttpApiBuilder.layer does
  pipe(
    Context.getOption(services, buildGroupKey(group.id)),
    Effect.fromOption(
      () =>
        `QueueGroup "${group.id}" has no handlers. Did you forget to provide MessageQueue.handlers(<${group.id} group>, …)?`,
    ),
    Effect.orDie,
  )

/** The handlers `handlers` holds, with `handle` adding one. */
const makeHandlers = <L extends ReadonlyArray<QueueMessageClass>, Handled extends L[number], R>(
  handlers: ReadonlyArray<QueueHandler<Handled, R>>,
): QueueHandlers<L, Handled, R> => ({
  [QueueHandlersTypeId]: QueueHandlersTypeId,
  handlers,
  handle<C extends Exclude<L[number], Handled>, R1>(
    message: C,
    handle: (message: C['Type']) => Effect.Effect<unknown, never, R1>,
  ) {
    return makeHandlers<L, Handled | C, R | R1>(Arr.append(handlers, { message, handle }))
  },
})

/** `handler`'s run on each batch of its message's queue. */
const buildConsumer = <R>(handler: QueueHandler<QueueMessageClass, R>) => {
  const decode = Schema.decodeEffect(buildCodec(handler.message))

  // A defect becomes a failure, so its record is reported as an undecoded body's is.
  const run = (record: SqsEvent['Records'][number]) =>
    decode(record.body).pipe(
      Effect.tapError((error) =>
        Effect.logError('queue message does not decode', Cause.fail(error)),
      ),
      Effect.flatMap((body) =>
        handler.handle(body).pipe(
          Effect.tapCause((cause) => Effect.logError('queue message failed', cause)),
          Effect.sandbox,
        ),
      ),
      Effect.mapError(() => ({ itemIdentifier: record.messageId })),
      Effect.annotateLogs({ queueMessageId: record.messageId }),
    )

  return (event: SqsEvent) =>
    Effect.partition(event.Records, (record) => run(record), { concurrency: 'unbounded' }).pipe(
      Effect.map(([, batchItemFailures]) => ({ batchItemFailures })),
      Effect.annotateLogs({ queue: handler.message.queue.name }),
    )
}

/**
 * The queue at the level of typed messages, over a `Queue`: one message, one queue, its class's
 * (`QueueMessage`), a module's messages one group (`group`), the app's groups one contract
 * (`contract`), modelled on `HttpApiGroup` and `HttpApiBuilder.group`. Its send side, `of`, gives
 * a module the service that sends its group's messages. Its receive side gives the worker a
 * group's handlers as a Layer (`handlers`), the consumer of each of a group's queues
 * (`consumers`), and their run on a process (`poll`) or a Lambda (`subscriber`).
 */
export class MessageQueue {
  /** The group `id` of `messages`: two messages on one queue fail typecheck. */
  static group<const Id extends string, const L extends ReadonlyArray<QueueMessageClass>>(
    id: Id,
    messages: OneQueueEach<L>,
  ): QueueGroup<Id, L> {
    return { id, messages }
  }

  /**
   * The app's contract: every group's messages, flat, the list the stack derives the queues
   * from, with `groups`, the list a poll requires the handlers of, and `names`, their queues'
   * names, the values a Lambda's variable may pick; two groups of one id or on one queue fail
   * typecheck.
   */
  static contract<const G extends ReadonlyArray<QueueGroup>>(
    groups: OneGroupEach<G>,
  ): QueueContract<G> {
    const messages = Arr.flatMap(groups, (group): G[number]['messages'] => group.messages)
    const names = Arr.map(messages, (message) => message.queue.name)
    return Object.assign(messages, { groups, names })
  }

  /**
   * `build` of each message `messages` lists, by its queue's name, each name a key, so a reader
   * indexes it without a miss. Cast once: `Record.fromEntries` widens its keys to `string`.
   */
  static byQueue<const L extends ReadonlyArray<QueueMessageClass>, A>(
    messages: L,
    build: (message: L[number]) => A,
  ): ByQueue<L, A> {
    const entries = Arr.map(messages, (message) => [message.queue.name, build(message)] as const)
    return Record.fromEntries(entries) as ByQueue<L, A>
  }

  /**
   * The service that sends each message of `group` to its class's queue, through the `Queue` in
   * context: its `send` takes those messages alone. The service's key names the group, so two
   * modules' services never share one.
   */
  static of<const Id extends string, const L extends ReadonlyArray<QueueMessageClass>>(
    group: QueueGroup<Id, L>,
  ) {
    type Message = L[number]['Type']
    const key = Context.Service<MessageQueueShape<Message>>(
      `@app-template/packages/aws/queue/MessageQueue<${group.id}>`,
    )

    const make = Effect.gen(function* () {
      const queue = yield* Queue
      const encoders = new Map(
        Arr.map(group.messages, (message) => [
          message as unknown,
          { name: message.queue.name, encode: SchemaCodec.encode(buildCodec(message)) },
        ]),
      )

      // A message's class is its key: its instance's constructor, as `new` and a decode build it.
      const encoderOf = (message: Message) => encoders.get(message.constructor)

      const send = Effect.fn('MessageQueue.send')(
        function* (message: Message) {
          // biome-ignore lint/plugin: `Message` is a message of the group, each of which has its encoder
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

    return Object.assign(key, { layer: Layer.effect(key, make) })
  }

  /**
   * The Layer of `group`'s handlers, the ones `build` adds, over `services`, the services they
   * read, as `HttpApiBuilder.group` with its services provided: it provides the group's service,
   * each queue's consumer over those services, and requires what `services` leaves open. A
   * message of the group with no handler fails typecheck, as `QueueHandlers.handle` refuses one
   * handled twice, of another group, or that fails.
   */
  static handlers<
    const Id extends string,
    const L extends ReadonlyArray<QueueMessageClass>,
    Handled extends L[number],
    R,
    RS,
    ES,
    RSIn,
  >(
    group: QueueGroup<Id, L>,
    build: (
      handlers: QueueHandlers<L>,
    ) => QueueHandlers<L, Handled, R> & EveryMessageHandled<L, Handled>,
    { services }: { readonly services: Layer.Layer<RS, ES, RSIn> },
  ): QueueGroupLayer<Id, L, ES, Exclude<R, RS> | RSIn> {
    const layer = Layer.effect(
      buildGroupKey(group.id),
      Effect.gen(function* () {
        const services = yield* Effect.context<R>()
        const { handlers } = build(makeHandlers([]))
        return new Map(
          Arr.map(handlers, (handler) => {
            const consume = buildConsumer(handler)
            // The run's own context wins: its scope, log annotations and span, never the build's.
            const consumer: QueueConsumer = (event) =>
              Effect.updateContext(consume(event), (run: Context.Context<never>) =>
                Context.merge(services, run),
              )
            return [handler.message.queue.name, consumer] as const
          }),
        )
      }),
    ).pipe(Layer.provide(services))
    return Object.assign(layer, { group })
  }

  /** The consumer of each queue of `group`, by the queue's name, from its handlers' service. */
  static consumers<Id extends string>(group: QueueGroup<Id>) {
    return buildGroupKey(group.id)
  }

  /**
   * Polls each queue of `contract` at its URL in `queueUrls`, by the queue's name, all at once
   * (`Queue.poll` per queue), each by its group's consumer: it requires every group's handlers
   * (`handlers`), whose services a caller builds once, so the queues share them (one database
   * pool for all). A queue `queueUrls` lacks fails it with a `QueueError` before any poll.
   */
  static readonly poll = Effect.fnUntraced(function* <const G extends ReadonlyArray<QueueGroup>>(
    contract: QueueContract<G>,
    queueUrls: Record.ReadonlyRecord<string, string>,
  ) {
    const services = yield* Effect.context<GroupServices<G>>()
    const groups = yield* Effect.forEach(contract.groups, (group) =>
      getGroupConsumers(services, group),
    )
    const consumers = Arr.flatMap(groups, Arr.fromIterable)
    const polls = yield* Effect.forEach(consumers, ([name, consume]) =>
      Record.get(queueUrls, name).pipe(
        Effect.fromOption(() => new QueueError({ cause: `no URL for the queue ${name}` })),
        Effect.map((url) => Queue.poll(url, consume)),
      ),
    )
    return yield* Effect.all(polls, { concurrency: 'unbounded', discard: true })
  })

  /**
   * The subscribe of `contract`'s queues to their groups' `handlers` Layers, which subscribes the
   * consumer of `message`'s queue to `queue`, the resource that queue is, one message per
   * invocation, as a Lambda's timeout retries its whole batch, over the handlers Layer of
   * `message`'s group alone and the services `layer` builds, once per environment, on the scope of
   * the host's init (`Queue.subscribe`). A group of `contract` with no Layer in `handlers` fails
   * typecheck (`{ missing: … }`), as does a message of no group of `contract`, and `layer` is
   * checked against the services every group's handlers read, collected across `handlers` as
   * `Layer.mergeAll` collects its layers'.
   */
  static subscriber<
    const G extends ReadonlyArray<QueueGroup>,
    const H extends ReadonlyArray<AnyGroupLayer<unknown, string, unknown>>,
  >(
    contract: QueueContract<G>,
    handlers: H &
      ReadonlyArray<AnyGroupLayer<Layer.Services<H[number]>, string, Layer.Error<H[number]>>> &
      EveryGroupHandled<G, H[number]['group']['id']>,
  ) {
    type R = Layer.Services<H[number]>
    type EH = Layer.Error<H[number]>
    return Effect.fnUntraced(function* <E, RIn, RQueue>(
      message: G[number]['messages'][number],
      {
        queue,
        layer,
      }: {
        readonly queue: Effect.Effect<SqsQueue, never, RQueue>
        readonly layer: Layer.Layer<R, E, RIn>
      },
    ): Effect.fn.Return<void, E | EH, QueueEventSource | RQueue | RIn | Scope.Scope> {
      // biome-ignore lint/plugin: the message's type is a message of the contract's groups
      const group = yield* pipe(
        contract.groups,
        Arr.findFirst((group) => Arr.contains(group.messages, message)),
        Effect.fromOption(() => `The queue message ${message.queue.name} is in no QueueGroup.`),
        Effect.orDie,
      )
      // biome-ignore lint/plugin: EveryGroupHandled refuses a group with no handlers at compile time
      const groupLayer = yield* pipe(
        handlers,
        Arr.findFirst((handler) => handler.group.id === group.id),
        Effect.fromOption(
          () =>
            `QueueGroup "${group.id}" has no handlers. Did you forget to provide MessageQueue.handlers(<${group.id} group>, …)?`,
        ),
        Effect.orDie,
      )
      const groupServices = yield* groupLayer.pipe(Layer.provide(layer), Layer.build)
      const consumers = yield* getGroupConsumers(groupServices, group)
      // biome-ignore lint/plugin: a consumer of each queue of the group, which the type does not tie to the queue's name
      const consume = yield* pipe(
        consumers.get(message.queue.name),
        Effect.fromNullishOr,
        Effect.orDie,
      )
      return yield* Queue.subscribe(queue, consume, { batchSize: 1 })
    })
  }
}
