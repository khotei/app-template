import { Case } from 'effect/ui/testing'

import { Inbox, MessageFeedLayer } from '#ui-learning/l16-atoms/inbox'

/**
 * Fixture: the inbox with its feed, as `main.ts` mounts it, a page of the workbench,
 * `/__workbench/Inbox/live`, and a start for a test. Each start has a registry of its own, so no
 * count leaks from one test into the next.
 */
export const InboxCases = Case.make(Inbox, { live: { layer: MessageFeedLayer } })
