export interface BucketResource {
  readonly name: string
  readonly lifecycle: { readonly abortIncompleteUploadDays: number }
}

export interface QueueResource {
  readonly name: string
  /** How many times a message is delivered unacknowledged before its dead-letter queue takes it. */
  readonly maxReceiveCount: number
  /** How long a delivered message stays hidden before SQS delivers it again. */
  readonly visibilityTimeoutSeconds: number
}

export interface Resources {
  readonly buckets: Record<string, BucketResource>
  readonly queues: Record<string, QueueResource>
}
