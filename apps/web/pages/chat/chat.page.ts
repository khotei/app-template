import type { Html } from 'effect/ui/html'

import type { ChatId } from '@app-template/domain/chat'
import { ChatText } from '@app-template/ui/chat'
import { CenteredPage, InlineAlert } from '@app-template/ui/web-kit'

import { Chat } from '#features/chat'

export const chatLayout = { light: 'ground', sidePanel: 'open' } as const

/** `/chats/:chatId`: an open chat, or an alert in its place once a bug breaks it. */
export const ChatPage = <M>(h: Html.H<M>, { chatId }: { readonly chatId: ChatId }) =>
  Chat(h, {
    fallback: () => CenteredPage(h).children(InlineAlert(h, `${ChatText.broken} Reload the page.`)),
    key: chatId,
    props: { chatId },
  })
