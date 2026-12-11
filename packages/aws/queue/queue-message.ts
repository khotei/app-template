import { type Duration, Schema } from 'effect'

/** How a queue delivers a message it holds, as a message's class declares it beside its name. */
export interface QueueDelivery {
  /** How long a delivered message stays hidden before the queue delivers it again. */
  readonly visibilityTimeout: Duration.Duration
  /** How many times a message is delivered unacknowledged before its dead-letter queue takes it. */
  readonly maxReceiveCount: number
}

/**
 * The queue a message's class owns, alone: its name, and how it delivers. A host derives the queue
 * from it, its consumer's timeout from `visibilityTimeout`.
 */
export interface QueueDefinition<Name extends string = string> extends QueueDelivery {
  /** The queue's name, the key its URL and its binding go by; renaming it makes a new queue. */
  readonly name: Name
}

/** A message's class, as `QueueMessage` declares it: a tagged schema with its queue. */
export interface QueueMessageClass<A extends { readonly _tag: string } = { readonly _tag: string }>
  extends Schema.Codec<A, unknown> {
  readonly queue: QueueDefinition
}

/**
 * The base class of a queue's one message, declared as
 * `class <Name> extends QueueMessage<<Name>>()(tag, fields, queue) {}`: a `Schema.TaggedClass` of
 * `fields`, its static `queue` the queue it alone travels on.
 *
 * Its fields go into the logs, so a message carries ids, never a user's text.
 */
export const QueueMessage =
  <Self>() =>
  <const Tag extends string, const Fields extends Schema.Struct.Fields, const Name extends string>(
    tag: Tag,
    fields: Fields,
    queue: QueueDefinition<Name>,
  ) =>
    // WORKAROUND(no issue): a static set on the class, not a subclass of it, as TypeScript refuses
    // to extend a base whose instance type is generic (TS2509); the caller's class extends this.
    Object.assign(
      Schema.TaggedClass<Self>()(tag, fields) as Schema.Class<
        Self,
        Schema.TaggedStruct<Tag, Fields>,
        unknown
      >,
      { queue },
    )
