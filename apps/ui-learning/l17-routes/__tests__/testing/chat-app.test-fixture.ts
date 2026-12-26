import { Router } from 'effect/ui'
import { Case } from 'effect/ui/testing'

import { ChatApp } from '#ui-learning/l17-routes/chat-app'
import { ChatRoute } from '#ui-learning/l17-routes/chat-route'

/**
 * Fixtures: the app at the address of a chat and of the list, each a page of the workbench,
 * `/__workbench/ChatApp/<key>`. The address is the case: the route comes from its Router.
 */
export const ChatAppCases = Case.make(ChatApp, {
  chat: {
    layer: Router.memory({ routes: ChatRoute, url: '/chats/c1' }),
    props: Router.props(ChatRoute),
  },
  list: {
    layer: Router.memory({ routes: ChatRoute, url: '/' }),
    props: Router.props(ChatRoute),
  },
})
