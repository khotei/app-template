import type { Component } from 'effect/ui'
import type { Html } from 'effect/ui/html'

import { type ChatId, ChatText } from '@app-template/ui/chat/domain'
import { Chat } from '@app-template/web/chat'
import { InlineAlert } from '@app-template/web/kit/card.view'
import { PageFrame } from '@app-template/web/kit/page-frame.view'
import { Spinner } from '@app-template/web/kit/spinner.view'

import { PagesRoute } from '#pages/pages.route'

/** `/chats/:chatId`: an open chat, or an alert in its place once a bug breaks it. */
export const ChatPage = <M>(h: Html.H<M>, { chatId }: { readonly chatId: ChatId }) =>
  Chat(h, {
    fallback: () =>
      PageFrame(h, {
        content: [
          h.div
            .class('m-auto py-4')
            .children(InlineAlert(h, `${ChatText.broken} Reload the page.`)),
        ],
      }),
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
    } satisfies Record<Component.Slots<typeof Chat>, unknown>,
  })
