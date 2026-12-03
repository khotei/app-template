import { String as Str } from 'effect'

/** A queue's URL in a process's environment, where the top level sets it by the queue's name. */
export class QueueUrl {
  /**
   * The variable that holds the URL of the queue named `queue`, `<NAME>_QUEUE_URL`
   * (`chat-initialized`'s is `CHAT_INITIALIZED_QUEUE_URL`).
   */
  static readonly buildKey = (queue: string) => `${Str.constantCase(queue)}_QUEUE_URL`
}
