import { Case } from 'effect/ui/testing'

import { ChatSettings, ChatSettingsMessage } from '#ui-learning/l09-kit/chat-settings'

/**
 * Fixtures: the settings at rest and with the question on show, each a page of the workbench,
 * `/__workbench/ChatSettings/<key>`, and a start for a test. The workbench loads `styles.css`, so
 * each piece of the design system is seen there in each of its states.
 *
 * ⚠️ `AppKit`'s pieces have no case of their own: a case takes a component, and they are functions.
 */
export const ChatSettingsCases = Case.make(ChatSettings, {
  confirming: { messages: [ChatSettingsMessage.RequestedDeleteDialog({ isOpen: true })] },
  resting: {},
})
