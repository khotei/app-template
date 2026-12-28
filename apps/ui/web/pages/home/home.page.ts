import { Option, Schema } from 'effect'
import { Command, Router, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { AskText, ChatId } from '@app-template/ui/chat/domain'
import { AskForm } from '@app-template/web/chat'
import { InlineAlert } from '@app-template/web/kit/card.view'
import { PageFrame } from '@app-template/web/kit/page-frame.view'

import { PagesRoute } from '#pages/pages.route'

const HomePageMessage = UiSchema.TaggedEnum({ CreatedChatAskForm: { chatId: ChatId } })

const PagesNavigation = Router.navigable(PagesRoute)

/** `/`: the form that asks in a new chat, which then opens at its own address. */
export const HomePage = Html.component({
  message: HomePageMessage,
  model: Schema.Struct({}),
  name: 'HomePage',
}).make({
  init: () => ({}),
  update: {
    CreatedChatAskForm: ($, { chatId }) =>
      $.run(PagesNavigation.Chat.push({ params: { chatId } }).pipe(Command.asNoop)),
  },
  view: (h) =>
    PageFrame(h, {
      content: [
        h.div.class('my-auto py-4').children(
          AskForm(h, {
            fallback: () => InlineAlert(h, `${AskText.broken} Reload the page.`),
            onEmit: { CreatedChat: ({ chatId }) => HomePageMessage.CreatedChatAskForm({ chatId }) },
            props: { chatId: Option.none(), takesAsk: true },
          }),
        ),
      ],
    }),
})
