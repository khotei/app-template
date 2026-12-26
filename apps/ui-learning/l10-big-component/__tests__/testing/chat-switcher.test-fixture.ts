import { Option } from 'effect'
import { Case } from 'effect/ui/testing'

import { ChatSwitcher } from '#ui-learning/l10-big-component/chat-switcher'

/**
 * Fixtures: the page as it starts, with no chat open, and one with "Commands" open, each a page of
 * the workbench, `/__workbench/ChatSwitcher/<key>`, and a start for a test. The bound editors come
 * with their parent, so no case names them.
 */
export const ChatSwitcherCases = Case.make(ChatSwitcher, {
  open: {
    model: {
      chats: [
        { id: 'c1', messages: [], title: 'Models' },
        { id: 'c2', messages: ['What is a Command?'], title: 'Commands' },
        { id: 'c3', messages: [], title: 'Layers' },
      ],
      open: Option.some('c2'),
      search: '',
    },
  },
  start: {},
})
