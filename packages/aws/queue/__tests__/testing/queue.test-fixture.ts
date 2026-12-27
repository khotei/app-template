import { Duration, Schema } from 'effect'

import { MessageQueue } from '#aws/queue/message-queue'

const delivery = { maxReceiveCount: 3, visibilityTimeout: Duration.seconds(30) }

/** A fixture: the message of `PingedQueue`, of two ids, as a module's message. */
export class Pinged extends Schema.TaggedClass<Pinged>()('Pinged', {
  chatId: Schema.String,
  messageId: Schema.String,
}) {}

/** A fixture: the message of `PongedQueue`, of another field than `Pinged`'s. */
export class Ponged extends Schema.TaggedClass<Ponged>()('Ponged', { ping: Schema.String }) {}

/** A fixture: the first queue of a test's list. */
export class PingedQueue extends MessageQueue.Class<PingedQueue>()('pinged', {
  message: Pinged,
  ...delivery,
}) {}

/** A fixture: the second queue of a test's list. */
export class PongedQueue extends MessageQueue.Class<PongedQueue>()('ponged', {
  message: Ponged,
  ...delivery,
}) {}

/** A fixture: each test queue's URL, by its name. */
export const urls = { pinged: 'http://sqs.test/0/pinged', ponged: 'http://sqs.test/0/ponged' }

/** A fixture: the body of a `Pinged` of `messageId`, as its queue holds it. */
export const buildPingedBody = (messageId: string) =>
  JSON.stringify({ _tag: 'Pinged', chatId: 'c1', messageId })
