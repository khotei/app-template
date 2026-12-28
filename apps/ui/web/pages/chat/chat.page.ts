import { Effect } from 'effect'
import type { Html } from 'effect/ui/html'

import type { ChatId } from '@app-template/ui/chat/domain'

/** `/chats/:chatId`: an open chat, or an alert in its place once a bug breaks it. */
export const ChatPage = <M>(_: Html.H<M>, { chatId }: { readonly chatId: ChatId }) =>
  Effect.runSync(Effect.die(['todo', chatId]))
