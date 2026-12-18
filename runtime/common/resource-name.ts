/** The project's name, which names its stacks. */
export const projectName = 'app-template' as const

/** How this app names a dead-letter queue: by its queue. */
export class ResourceName {
  /** A queue's dead-letter queue, named from the queue's own name. */
  static readonly buildDeadLetter = (queue: string): string => `${queue}-dlq`
}
