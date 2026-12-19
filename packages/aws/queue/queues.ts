import type { Queue as SqsQueue } from '@alchemy.run/aws/SQS/Queue'
import { consumeQueueMessages } from '@alchemy.run/aws/SQS/QueueEventSource'
import { SendMessage } from '@alchemy.run/aws/SQS/SendMessage'
import { SendMessageHttp } from '@alchemy.run/aws/SQS/SendMessageHttp'
import { SQSService } from '@effect-aws/client-sqs'
import {
  Array as Arr,
  Config,
  ConfigProvider,
  Context,
  Effect,
  Layer,
  type Record,
  Schema,
} from 'effect'

import { type MessageOf, MessageQueue, type QueueClass } from '#aws/queue/message-queue'
import { QueueError } from '#aws/queue/queue-error'
import { QueuePoll } from '#aws/queue/queue-poll'

/** The names of the queues `Q` lists. */
type QueueNames<Q extends ReadonlyArray<QueueClass>> = Q[number]['queueName']

/**
 * The name of `queue`, typed as its class's own: a property read on a list's element widens it to
 * `string`, which indexes no record by the list's names.
 */
const getQueueName = <K extends QueueClass>(queue: K): K['queueName'] => queue.queueName

/** A value per queue of `Q`, by its name: every name, so a read of one never misses. */
export type ByQueue<Q extends ReadonlyArray<QueueClass>, X> = {
  readonly [Name in QueueNames<Q>]: X
}

/** The members of `L` listed more than once. */
type Repeated<L extends ReadonlyArray<unknown>> = L extends readonly [
  infer First,
  ...infer Rest extends ReadonlyArray<unknown>,
]
  ? (First extends Rest[number] ? First : never) | Repeated<Rest>
  : never

type SharedNames<Q extends ReadonlyArray<QueueClass>> = Repeated<{
  readonly [K in keyof Q]: Q[K]['queueName']
}>

/** `Q` when no two queues share a name, else a list whose element names the shared ones. */
type OneQueueEach<Q extends ReadonlyArray<QueueClass>> = [SharedNames<Q>] extends [never]
  ? Q
  : ReadonlyArray<`two queues share the name: ${Extract<SharedNames<Q>, string>}`>

/**
 * What `handle` takes besides `K`: nothing for a queue of the list not yet handled, else an object
 * whose one key says why `K` is refused, which the call's error shows.
 */
type Admitted<Q extends ReadonlyArray<QueueClass>, H extends string, K extends QueueClass> = [
  K,
] extends [Q[number]]
  ? [K['queueName']] extends [H]
    ? { readonly handledTwice: K['queueName'] }
    : unknown
  : { readonly notInTheList: K['queueName'] }

/**
 * The handlers as `poll`, `map` and `fromConfig` require them: every queue handled, or an object
 * whose one key names the queues left without a handler, which the call's error shows.
 */
type Complete<Q extends ReadonlyArray<QueueClass>, H extends string, E, R, S> = [
  Exclude<QueueNames<Q>, H>,
] extends [never]
  ? QueueHandlers<Q, QueueNames<Q>, E, R, S>
  : { readonly noHandlerFor: Exclude<QueueNames<Q>, H> }

/** A queue of `Q` with its handler, one per queue, each its own class's. */
type HandledOf<Q extends ReadonlyArray<QueueClass>, E, R, S> = Q[number] extends infer K
  ? K extends QueueClass
    ? HandledQueue<K, E, R, S>
    : never
  : never

/** A queue with its handler of the handlers `T`, one per queue, each its own class's. */
export type Handled<T> =
  T extends QueueHandlers<infer Q, infer _H, infer E, infer R, infer S>
    ? HandledOf<Q, E, R, S>
    : never

/**
 * The context the handlers read: `services` built in the caller's scope, over the caller's own
 * context, which holds what `services` leaves open.
 */
const buildContext = Effect.fnUntraced(function* <S, E, R>(services: Layer.Layer<S, E, R>) {
  const built = yield* Layer.build(services)
  const caller = yield* Effect.context<R>()
  return Context.merge(caller, built)
})

/**
 * `handle` over the services `layer` adds: its requirements are `S | R` before and `S | ROut |
 * Exclude<R, ROut> | RIn` after, the same set, as `layer` gives what it takes out of `R`.
 *
 * WORKAROUND(no issue): tsc cannot see that `R` is within `ROut | Exclude<R, ROut>` while `R` is
 * open, so the handler is typed again by a cast.
 */
const provideHandle = <A, S, R, ROut, RIn>(
  handle: (message: A) => Effect.Effect<unknown, never, S | R>,
) => handle as (message: A) => Effect.Effect<unknown, never, S | ROut | Exclude<R, ROut> | RIn>

/**
 * A queue and its one handler, over the services every handler of its list reads, `services`,
 * which leave open `R` and fail as built with `E`.
 */
export class HandledQueue<K extends QueueClass, E, R, S> {
  constructor(
    readonly queue: K,
    readonly handle: (message: MessageOf<K>) => Effect.Effect<unknown, never, S | R>,
    readonly services: Layer.Layer<S, E, R>,
  ) {}

  /**
   * The run of the handler on each batch, over `context`, the services' build: each batch runs in
   * its run's own scope, log annotations and span, never the build's.
   */
  buildConsume(context: Context.Context<S | R>) {
    return MessageQueue.buildConsume(this.queue, (message: MessageOf<K>) =>
      this.handle(message).pipe(
        Effect.updateContext((run: Context.Context<never>) => Context.merge(context, run)),
      ),
    )
  }

  /** The handler over `layer` too, built with the services. */
  provide<ROut, E2, RIn>(layer: Layer.Layer<ROut, E2, RIn>) {
    return new HandledQueue<K, E | E2, Exclude<R, ROut> | RIn, S | ROut>(
      this.queue,
      provideHandle<MessageOf<K>, S, R, ROut, RIn>(this.handle),
      this.services.pipe(Layer.provideMerge(layer)),
    )
  }

  /**
   * The handler in a process: its queue polled at `url`, over the `SQSService` in context, each
   * batch by the handler, over a build of the services of its own, its logs annotated with the
   * queue's name. SQS's failures no handler settles are defects, so the error is the services'
   * alone.
   */
  poll(url: string) {
    return buildContext(this.services).pipe(
      Effect.flatMap((context) => QueuePoll.poll(url, this.buildConsume(context))),
      Effect.annotateLogs({ queue: this.queue.queueName }),
      Effect.scoped,
    )
  }

  /**
   * The handler on a Lambda's event source of the queue `declare` declares, one message per
   * invocation, as a Lambda's timeout retries its whole batch: builds the services over `leaves`
   * once per environment, in the scope of the host's init, so they live as long as the Lambda.
   */
  consume<RQ, ROut, E2, RIn>(
    declare: (queue: K) => Effect.Effect<SqsQueue, never, RQ>,
    leaves: Layer.Layer<ROut, E2, RIn>,
  ) {
    const handled = this.provide(leaves)
    return Effect.gen(function* () {
      const context = yield* buildContext(handled.services)
      const consume = handled.buildConsume(context)
      return yield* consumeQueueMessages(declare(handled.queue), { batchSize: 1 }, (event) =>
        consume(event),
      )
    })
  }
}

/**
 * `handled` typed as its own queue's pair, one of `HandledOf`'s members.
 *
 * WORKAROUND(no issue): a pair is stored as the list's, `HandledQueue<Q[number], …>`, as tsc
 * cannot read a member of `HandledOf` while `Q` is open; each pair was added as its own queue's,
 * which this cast gives back.
 */
const toHandledOf = <Q extends ReadonlyArray<QueueClass>, E, R, S>(
  handled: HandledQueue<Q[number], E, R, S>,
) => handled as unknown as HandledOf<Q, E, R, S>

/**
 * WORKAROUND(no issue): `Complete<Q, H, E, R, S>` is `QueueHandlers<Q, QueueNames<Q>, E, R, S>` whenever a call on
 * it typechecks; tsc cannot resolve the conditional while `H` is open inside the class.
 */
const toQueueHandlers = <Q extends ReadonlyArray<QueueClass>, H extends string, E, R, S>(
  handlers: Complete<Q, H, E, R, S>,
) => handlers as unknown as QueueHandlers<Q, QueueNames<Q>, E, R, S>

/**
 * The handlers of a list's queues, a list of pairs of a queue and its handler, built a queue at a
 * time (`handle`), then given the services they read (`provide`), built once per host of a pair:
 * `H` the names handled so far, `E` and `R` what the services fail with and leave open, `S` what
 * they give. Immutable: each call returns new handlers. Modelled on `RpcGroup.toHandlers`
 * (`repos/effect/packages/effect/src/rpc/RpcGroup.ts:312`).
 */
export class QueueHandlers<const Q extends ReadonlyArray<QueueClass>, H extends string, E, R, S> {
  constructor(
    /**
     * The list the handlers were made from, its queues without their handlers: what a stack
     * creates, a sender sends to and a process reads the URLs of (`queues.map`,
     * `queues.decodeUrls`, `queues.layerSendFromUrls`).
     */
    readonly queues: Queues<Q>,
    readonly handled: ReadonlyArray<HandledQueue<Q[number], E, R, S>>,
    readonly services: Layer.Layer<S, E, R>,
  ) {}

  /** Adds `queue`'s handler: a queue of the list, not yet handled, of its own message. */
  handle<K extends QueueClass, RH>(
    queue: K & Admitted<Q, H, K>,
    handle: (message: MessageOf<K>) => Effect.Effect<unknown, never, RH>,
  ): QueueHandlers<Q, H | K['queueName'], E, R | RH, S> {
    const added = new HandledQueue<K, E, R | RH, S>(queue, handle, this.services)
    return new QueueHandlers<Q, H | K['queueName'], E, R | RH, S>(
      this.queues,
      /*
       * WORKAROUND(no issue): `K` is a queue of `Q` whenever the call typechecks (`Admitted`),
       * which tsc cannot see while `K` is open, so the pair is typed as the list's by a cast.
       */
      Arr.append(this.handled, added as unknown as HandledQueue<Q[number], E, R | RH, S>),
      this.services,
    )
  }

  /**
   * Gives the handlers added so far the services of `layer`, built once by each pair's host: a
   * module's services by their `layer`, the leaves they reach left to the host.
   */
  provide<ROut, E2, RIn>(layer: Layer.Layer<ROut, E2, RIn>) {
    const services = this.services.pipe(Layer.provideMerge(layer))
    return new QueueHandlers<Q, H, E | E2, Exclude<R, ROut> | RIn, S | ROut>(
      this.queues,
      Arr.map(
        this.handled,
        (handled) =>
          new HandledQueue<Q[number], E | E2, Exclude<R, ROut> | RIn, S | ROut>(
            handled.queue,
            provideHandle<MessageOf<Q[number]>, S, R, ROut, RIn>(handled.handle),
            services,
          ),
      ),
      services,
    )
  }

  /**
   * `build` of each queue with its handler, as the stack declares a Lambda for each and a process
   * polls each.
   */
  map<X>(this: Complete<Q, H, E, R, S>, build: (handled: HandledOf<Q, E, R, S>) => X) {
    return Arr.map(toQueueHandlers(this).handled, (handled) => build(toHandledOf(handled)))
  }

  /**
   * The queue with its handler that the variable `key` names, as each worker Lambda's one entry
   * picks its own: a name of no queue fails with a `ConfigError` listing the names.
   */
  fromConfig(this: Complete<Q, H, E, R, S>, key: string) {
    const { handled } = toQueueHandlers(this)
    return Config.Literals(
      Arr.map(handled, (each) => getQueueName(each.queue)),
      key,
    ).pipe(
      Config.mapEffect((name) =>
        Arr.findFirst(handled, (each) => each.queue.queueName === name).pipe(
          Effect.fromOption,
          Effect.map((each) => toHandledOf(each)),
          Effect.mapError(
            () => new Config.ConfigError(new ConfigProvider.SourceError({ message: name })),
          ),
        ),
      ),
    )
  }
}

/**
 * An app's list of queues, each declared as a class (`MessageQueue.Class`): what its stack creates,
 * its api sends to and its worker handles (`handle`), each derived from the list, so a queue joins
 * an app by one line here. Two queues of one name fail typecheck.
 */
export class Queues<const Q extends ReadonlyArray<QueueClass>> {
  private constructor(readonly classes: Q) {}

  static make<const Q extends ReadonlyArray<QueueClass>>(...queues: OneQueueEach<Q>): Queues<Q> {
    /*
     * WORKAROUND(no issue): `OneQueueEach<Q>` is `Q` whenever the call typechecks, which tsc
     * cannot see while `Q` is open.
     */
    return new Queues(queues as Q)
  }

  /** The handlers, the first one `queue`'s; `QueueHandlers.handle` adds the rest. */
  handle<K extends QueueClass, RH>(
    queue: K & Admitted<Q, never, K>,
    handle: (message: MessageOf<K>) => Effect.Effect<unknown, never, RH>,
  ): QueueHandlers<Q, K['queueName'], never, RH, never> {
    return new QueueHandlers<Q, never, never, never, never>(this, [], Layer.empty).handle(
      queue,
      handle,
    )
  }

  /** `f` of each queue, in the list's order, as a stack declares a resource for each. */
  map<X>(f: (queue: Q[number]) => X) {
    const list: ReadonlyArray<Q[number]> = this.classes
    return Arr.map(list, (queue) => f(queue))
  }

  /**
   * The URL of each queue in `urls`, a record the environment holds by name, decoded once as a
   * process starts: a queue it lacks fails with a `ConfigError` naming it.
   */
  decodeUrls(urls: Config.Config<Record.ReadonlyRecord<string, string>>) {
    const list: ReadonlyArray<Q[number]> = this.classes
    const decode = Schema.decodeUnknownEffect(
      Schema.Record(Schema.Literals(Arr.map(list, (queue) => getQueueName(queue))), Schema.String),
    )
    return urls.pipe(
      Config.mapEffect((record) =>
        decode(record).pipe(Effect.mapError((error) => new Config.ConfigError(error))),
      ),
    )
  }

  /**
   * The sends of every queue, each over the send of one body `buildSendBody` builds for its queue,
   * whose refusal fails the send with a `QueueError` of its cause.
   */
  private layerSend<EB, E, R>(
    buildSendBody: (
      queue: Q[number],
    ) => Effect.Effect<(body: string) => Effect.Effect<unknown, EB>, E, R>,
  ) {
    return MessageQueue.layerSends(this.classes, (queue) =>
      buildSendBody(queue).pipe(
        Effect.map((sendBody) =>
          MessageQueue.buildSend(queue, (body) =>
            sendBody(body).pipe(
              Effect.asVoid,
              Effect.mapError((cause) => new QueueError({ cause })),
            ),
          ),
        ),
      ),
    )
  }

  /** The sends of every queue in a process: over the `SQSService` in context, each at its URL. */
  layerSendFromUrls(urls: ByQueue<Q, string>) {
    return this.layerSend(
      Effect.fnUntraced(function* (queue) {
        const sqs = yield* SQSService
        const QueueUrl = urls[getQueueName(queue)]
        return (MessageBody: string) => sqs.sendMessage({ QueueUrl, MessageBody })
      }),
    )
  }

  /**
   * The sends of every queue on a Lambda, each over Alchemy's `SQS.SendMessage` on the resource
   * `declare` declares for it, which grants the Lambda `sqs:SendMessage` on it and reads its URL
   * where it runs.
   */
  layerSendFromBinding<RQ>(declare: (queue: Q[number]) => Effect.Effect<SqsQueue, never, RQ>) {
    return this.layerSend(
      Effect.fnUntraced(function* (queue) {
        const sendMessage = yield* SendMessage(yield* declare(queue))
        return (MessageBody: string) => sendMessage({ MessageBody })
      }),
    ).pipe(Layer.provide(SendMessageHttp))
  }
}
