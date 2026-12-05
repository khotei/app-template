import { Config, String as Str } from 'effect'

/** A queue's URL in a process's environment, where the top level sets it by the queue's name. */
export class QueueUrl {
  /**
   * The variable that holds the URL of the queue named `queue`, `<NAME>_QUEUE_URL`
   * (`order-shipped`'s is `ORDER_SHIPPED_QUEUE_URL`).
   */
  static readonly buildKey = (queue: string) => `${Str.constantCase(queue)}_QUEUE_URL`

  /** The URL of the queue named `queue`, read from the variable `buildKey` names. */
  static readonly buildConfig = (queue: string) => Config.String(QueueUrl.buildKey(queue))
}
