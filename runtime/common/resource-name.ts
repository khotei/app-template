/** The project's name, which names its stacks. */
export const projectName = 'app-template' as const

export class ResourceName {
  /** A queue's dead-letter queue, named from the queue's own name. */
  static readonly buildDeadLetter = (queue: string): string => `${queue}-dlq`
}
