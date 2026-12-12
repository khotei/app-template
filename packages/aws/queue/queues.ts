import type { Queue as SqsQueue } from '@alchemy.run/aws/SQS/Queue'
import { consumeQueueMessages } from '@alchemy.run/aws/SQS/QueueEventSource'
import { SendMessage } from '@alchemy.run/aws/SQS/SendMessage'
import { SendMessageHttp } from '@alchemy.run/aws/SQS/SendMessageHttp'
import { SQSService } from '@effect-aws/client-sqs'
import { Array as Arr, Config, Context, Effect, Layer, Record, Schema } from 'effect'

import {
  layerQueues,
  listenerKey,
  type QueueClass,
  type QueueListener,
} from '#aws/queue/message-queue'
import { QueueError } from '#aws/queue/queue-error'
import { pollQueue } from '#aws/queue/queue-poll'

/** The names of the queues `Q` lists. */
type QueueNames<Q extends ReadonlyArray<QueueClass>> = Q[number]['queueName']

/**
 * The name of `queue`, typed as its class's own: a property read on a list's element widens it to
 * `string`, which indexes no record by the list's names.
 */
const nameOf = <K extends QueueClass>(queue: K): K['queueName'] => queue.queueName

/** The message of the queue `K`. */
type MessageOf<K extends QueueClass> = K['message']['Type']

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
 * The handlers as `poll` and `consume` require them: every queue handled, or an object whose one
 * key names the queues left without a handler, which the call's error shows.
 */
type Complete<Q extends ReadonlyArray<QueueClass>, H extends string, E, R> = [
  Exclude<QueueNames<Q>, H>,
] extends [never]
  ? QueueHandlers<Q, QueueNames<Q>, E, R>
  : { readonly noHandlerFor: Exclude<QueueNames<Q>, H> }

/** What every concrete `MessageQueue.Class` has and `QueueClass` erases: its typed `listen`. */
interface Listens<Name extends string, A> {
  listen<R>(
    handle: (message: A) => Effect.Effect<unknown, never, R>,
  ): Layer.Layer<QueueListener<Name>, never, R>
}

/** `queue`'s listener running `handle`. */
const listenWith = <K extends QueueClass, R>(
  queue: K,
  handle: (message: MessageOf<K>) => Effect.Effect<unknown, never, R>,
) =>
  // CAST: `QueueClass` erases `listen`, as its message's type sits in both variances; every
  // concrete class has it, typed by its own name and message, which this restores.
  (queue as unknown as Listens<K['queueName'], MessageOf<K>>).listen(handle)

/**
 * CAST: `Complete<Q, H, E, R>` is `QueueHandlers<Q, QueueNames<Q>, E, R>` whenever a call on it
 * typechecks; tsc cannot resolve the conditional while `H` is open inside the class.
 */
const asComplete = <Q extends ReadonlyArray<QueueClass>, H extends string, E, R>(
  handlers: Complete<Q, H, E, R>,
) => handlers as unknown as QueueHandlers<Q, QueueNames<Q>, E, R>

/**
 * The handlers of a list's queues, built a queue at a time (`handle`), then given the services
 * they read (`provide`): `H` the names handled so far, `E` and `R` what their listeners' Layer
 * fails with and requires. Immutable: each call returns new handlers. Modelled on
 * `RpcGroup.toHandlers` (`repos/effect/packages/effect/src/rpc/RpcGroup.ts:312`): one listener per
 * queue, under its queue's own key, all built once, so the queues of a process share their
 * services.
 */
export class QueueHandlers<const Q extends ReadonlyArray<QueueClass>, H extends string, E, R> {
  constructor(
    readonly queues: Q,
    readonly listeners: Layer.Layer<QueueListener<H>, E, R>,
  ) {}

  /** Adds `queue`'s handler: a queue of the list, not yet handled, of its own message. */
  handle<K extends QueueClass, RH>(
    queue: K & Admitted<Q, H, K>,
    handle: (message: MessageOf<K>) => Effect.Effect<unknown, never, RH>,
  ): QueueHandlers<Q, H | K['queueName'], E, R | RH> {
    const listeners = Layer.merge(this.listeners, listenWith<K, RH>(queue, handle))
    // CAST: `QueueListener<H> | QueueListener<K>` is `QueueListener<H | K>`, as it distributes,
    // which tsc cannot see while `H` and `K` are open.
    return new QueueHandlers(
      this.queues,
      listeners as Layer.Layer<QueueListener<H | K['queueName']>, E, R | RH>,
    )
  }

  /**
   * Gives the handlers added so far the services of `layer`, built once for all of them: a
   * module's services by their `layerNoDeps`, the leaves they reach left to the host.
   */
  provide<ROut, E2, RIn>(
    layer: Layer.Layer<ROut, E2, RIn>,
  ): QueueHandlers<Q, H, E | E2, Exclude<R, ROut> | RIn> {
    return new QueueHandlers(this.queues, this.listeners.pipe(Layer.provide(layer)))
  }

  /**
   * The handlers in a process: every queue polled at its URL in `urls`, all at once, over the
   * `SQSService` in context, each batch by its queue's handler, over one build of their services.
   * SQS's failures no handler settles are defects, so the error is the services' alone.
   */
  poll(this: Complete<Q, H, E, R>, urls: ByQueue<Q, string>) {
    const { queues, listeners } = asComplete(this)
    const list: ReadonlyArray<Q[number]> = queues
    return Effect.gen(function* () {
      const context = yield* Layer.build(listeners)
      const polls = Arr.map(list, (queue) =>
        pollQueue(
          urls[nameOf(queue)],
          Context.get(context, listenerKey<QueueNames<Q>>(queue.queueName)),
        ).pipe(Effect.orDie),
      )
      return yield* Effect.all(polls, { concurrency: 'unbounded', discard: true })
    }).pipe(Effect.scoped)
  }

  /**
   * `queue`'s handler on a Lambda's event source of `resource`, one message per invocation, as a
   * Lambda's timeout retries its whole batch: builds every handler's services once per
   * environment, in the scope of the host's init, so they live as long as the Lambda.
   */
  consume<RQ>(
    this: Complete<Q, H, E, R>,
    queue: Q[number],
    resource: Effect.Effect<SqsQueue, never, RQ>,
  ) {
    const { listeners } = asComplete(this)
    return Effect.gen(function* () {
      const context = yield* Layer.build(listeners)
      const consume = Context.get(context, listenerKey<QueueNames<Q>>(queue.queueName))
      return yield* consumeQueueMessages(resource, { batchSize: 1 }, consume)
    })
  }
}

/**
 * An app's list of queues, each declared as a class (`MessageQueue.Class`): what its stack creates,
 * its api sends to and its worker handles (`handle`), each derived from the list, so a queue joins
 * an app by one line here. Two queues of one name fail typecheck.
 */
export class Queues<const Q extends ReadonlyArray<QueueClass>> {
  private constructor(readonly queues: Q) {}

  static make<const Q extends ReadonlyArray<QueueClass>>(...queues: OneQueueEach<Q>): Queues<Q> {
    // CAST: `OneQueueEach<Q>` is `Q` whenever the call typechecks.
    return new Queues(queues as Q)
  }

  /** The handlers, the first one `queue`'s; `QueueHandlers.handle` adds the rest. */
  handle<K extends QueueClass, RH>(
    queue: K & Admitted<Q, never, K>,
    handle: (message: MessageOf<K>) => Effect.Effect<unknown, never, RH>,
  ): QueueHandlers<Q, K['queueName'], never, RH> {
    return new QueueHandlers(this.queues, listenWith<K, RH>(queue, handle))
  }

  /** `f` of each queue, by its name, as a stack declares a resource and a Lambda for each. */
  map<X>(f: (queue: Q[number]) => X): ByQueue<Q, X> {
    const list: ReadonlyArray<Q[number]> = this.queues
    // CAST: the list holds one queue per name (`make`), so the record holds every name.
    return Record.fromEntries(
      Arr.map(list, (queue) => [queue.queueName, f(queue)] as const),
    ) as ByQueue<Q, X>
  }

  /**
   * The URL of each queue in `urls`, a record the environment holds by name, decoded once as a
   * process starts: a queue it lacks fails with a `ConfigError` naming it.
   */
  decodeUrls(urls: Config.Config<Record.ReadonlyRecord<string, string>>) {
    const list: ReadonlyArray<Q[number]> = this.queues
    const decode = Schema.decodeUnknownEffect(
      Schema.Record(Schema.Literals(Arr.map(list, (queue) => nameOf(queue))), Schema.String),
    )
    return urls.pipe(
      Config.mapEffect((record) =>
        decode(record).pipe(Effect.mapError((error) => new Config.ConfigError(error))),
      ),
    )
  }

  /**
   * The queue the variable `key` names, as each worker Lambda's one entry picks its own: a name of
   * no queue fails with a `ConfigError` listing the names.
   */
  fromConfig(key: string) {
    const list: ReadonlyArray<Q[number]> = this.queues
    const byName = this.map((queue) => queue)
    return Config.Literals(
      Arr.map(list, (queue) => nameOf(queue)),
      key,
    ).pipe(Config.map((name) => byName[name]))
  }

  /** The sends of every queue in a process: over the `SQSService` in context, each at its URL. */
  layerSendFromUrls(urls: ByQueue<Q, string>) {
    return layerQueues(
      this.queues,
      Effect.fnUntraced(function* (queue) {
        const sqs = yield* SQSService
        const QueueUrl = urls[nameOf(queue)]
        return queue.buildSend((MessageBody) =>
          sqs.sendMessage({ QueueUrl, MessageBody }).pipe(
            Effect.asVoid,
            Effect.mapError((cause) => new QueueError({ cause })),
          ),
        )
      }),
    )
  }

  /**
   * The sends of every queue on a Lambda, each over Alchemy's `SQS.SendMessage` on its resource in
   * `resources`, which grants the Lambda `sqs:SendMessage` on it and reads its URL where it runs.
   */
  layerSendFromBinding<RQ>(resources: ByQueue<Q, Effect.Effect<SqsQueue, never, RQ>>) {
    return layerQueues(
      this.queues,
      Effect.fnUntraced(function* (queue) {
        const sendMessage = yield* SendMessage(yield* resources[nameOf(queue)])
        return queue.buildSend((MessageBody) =>
          sendMessage({ MessageBody }).pipe(
            Effect.asVoid,
            Effect.mapError((cause) => new QueueError({ cause })),
          ),
        )
      }),
    ).pipe(Layer.provide(SendMessageHttp))
  }
}
