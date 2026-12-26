import { Case } from 'effect/ui/testing'

import { ChatActions } from '#ui-learning/l08-context/chat-actions'

/**
 * Fixtures: the page in three states, each a page of the workbench,
 * `/__workbench/ChatActions/<key>`, and a start for a test.
 */
export const ChatActionsCases = Case.make(ChatActions, {
  locked: { model: { isChatPinned: false, isLocked: true, isMessagePinned: true } },
  pinned: { model: { isChatPinned: true, isLocked: false, isMessagePinned: true } },
  unlocked: {},
})
