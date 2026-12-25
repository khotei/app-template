import { Case } from 'effect/ui/testing'

import { ChatList } from '#ui-learning/l03-children/chat-list'

/**
 * Fixture: the list as the page opens it, with the three chats of its `init`: Models, Commands and
 * Layers. A page of the workbench, `/__workbench/ChatList/loaded`, and a start for a test.
 */
export const ChatListCases = Case.make(ChatList, { loaded: {} })
