import { Option, Schema } from 'effect'
import { Command, Router, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { ChatId } from '@app-template/ui/chat/domain'
import { AskForm, AskFormBroken } from '@app-template/web/chat'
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
            fallback: () => AskFormBroken(h),
            onEmit: { CreatedChat: ({ chatId }) => HomePageMessage.CreatedChatAskForm({ chatId }) },
            props: { chatId: Option.none(), takesAsk: true },
          }),
        ),
      ],
    }),
})
