import type { Html } from 'effect/ui/html'

import type { ChatId } from '@app-template/domain/chat'
import { ChatText } from '@app-template/ui/headless/chat'
import { CenteredPage, InlineAlert, Spinner } from '@app-template/ui/web-kit'

import { Chat } from '#features/chat'
import { PagesRoute } from '#pages/pages.route'

/** Beside the open panel, on a lit ground. */
export const chatLayout = { light: 'ground', sidePanel: 'open' } as const

/** `/chats/:chatId`: an open chat, or an alert in its place once a bug breaks it. */
export const ChatPage = <M>(h: Html.H<M>, { chatId }: { readonly chatId: ChatId }) =>
  Chat(h, {
    fallback: () => CenteredPage(h).children(InlineAlert(h, `${ChatText.broken} Reload the page.`)),
    key: chatId,
    props: { chatId },
    slots: {
      loading: Spinner(h, ChatText.loading),
      notFound: h.div
        .class('flex flex-col items-center gap-2')
        .children(
          InlineAlert(h, ChatText.notFound),
          h.a.attr('href', PagesRoute.Home.href()).class('underline').children('Start a new chat'),
        ),
      unavailable: InlineAlert(h, ChatText.unavailable),
    },
  })
