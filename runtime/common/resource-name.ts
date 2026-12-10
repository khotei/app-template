/** How this app names its AWS resources: its stacks by the project, a dead-letter queue by its queue. */
export class ResourceName {
  static readonly project = 'app-template' as const

  /** A queue's dead-letter queue, named from the queue's own physical name. */
  static readonly buildDeadLetter = (queue: string): string => `${queue}-dlq`
}
