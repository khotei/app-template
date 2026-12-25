import { Case } from 'effect/ui/testing'

import { ChatPins } from '#ui-learning/l05-slots/chat-pins'

/**
 * Fixtures: the pinned messages, none and the two of `init`, each a page of the workbench,
 * `/__workbench/ChatPins/<key>`, and a start for a test.
 *
 * ⚠️ The panel has no case of its own: a case mounts its component alone, and a component that
 *    places a slot throws when no caller stands around it.
 */
export const ChatPinsCases = Case.make(ChatPins, {
  none: { model: { pinned: [] } },
  two: {},
})
