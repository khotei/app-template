import type { Resources } from '@app-template/packages/aws'

/**
 * Lambda's ceiling, above a worker Lambda's timeout and its margin (`runtime/functions/worker`): a
 * message still handled past it is delivered again, and its redelivery fails the reply.
 */
const visibilityTimeoutSeconds = 900

export const resources = {
  buckets: {
    attachments: {
      name: 'attachments',
      lifecycle: { abortIncompleteUploadDays: 1 },
    },
  },
  queues: {
    userMessageCreated: {
      name: 'user-message-created',
      maxReceiveCount: 3,
      visibilityTimeoutSeconds,
    },
    chatInitialized: {
      name: 'chat-initialized',
      maxReceiveCount: 3,
      visibilityTimeoutSeconds,
    },
    messageRetried: {
      name: 'message-retried',
      maxReceiveCount: 3,
      visibilityTimeoutSeconds,
    },
  },
} as const satisfies Resources

/** The name of a queue of the inventory, which keys `Queues`, the stack's queues by name. */
export type QueueName = (typeof resources.queues)[keyof typeof resources.queues]['name']
