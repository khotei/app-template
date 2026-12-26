import { Case } from 'effect/ui/testing'

import { ChatDetails } from '#ui-learning/l07-compound/chat-details'

/**
 * Fixtures: the details with both sections closed, a page of the workbench,
 * `/__workbench/ChatDetails/closed`, and a start for a test.
 *
 * ⚠️ There is no case of an open section: a case sets its own component's Model, and which section
 *    is open is in the group's.
 */
export const ChatDetailsCases = Case.make(ChatDetails, { closed: {} })
