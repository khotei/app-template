import { Route } from 'effect/ui'

import { ChatId } from '@app-template/ui/chat/domain'

/** The web's routes: a new chat at `/`, an open one at its own; the server answers any other with a 404. */
export const PagesRoute = Route.union({
  Chat: Route.make('/chats/:chatId', { params: { chatId: ChatId } }),
  Home: Route.make('/'),
})
