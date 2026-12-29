import { Option, Schema } from 'effect'
import { Command, Head, Router, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { Orb } from '@app-template/ui-packages/web-kit/orb.view'
import { PageFrame } from '@app-template/ui-packages/web-kit/page-frame.view'
import { ChatId } from '@app-template/ui/chat/domain'

import { AskForm, AskFormBroken, AssistantNote } from '#chat'
import { PagesRoute } from '#pages/pages.route'

const HomePageMessage = UiSchema.TaggedEnum({ CreatedChatAskForm: { chatId: ChatId } })

const PagesNavigation = Router.navigable(PagesRoute)

const Greeting = <M>(h: Html.H<M>) =>
  h.div
    .class('flex flex-col items-center justify-center gap-6 text-center text-muted-foreground')
    .children(
      Orb(h),
      h.div
        .class('flex flex-col gap-3')
        .children(
          h.h1
            .class('text-headline')
            .children('Bring the hard question.', h.br, 'Leave with the answer.'),
          h.p
            .class('text-lead')
            .children('An AI assistant for the questions that take thought. No sign-in needed.'),
        ),
    )

/** `/`: the form that asks in a new chat, which then opens at its own address. */
export const HomePage = Html.component({
  message: HomePageMessage,
  model: Schema.Struct({}),
  name: 'HomePage',
}).make({
  head: () => [Head.title('New chat')],
  init: () => ({}),
  update: {
    CreatedChatAskForm: ($, { chatId }) =>
      $.run(PagesNavigation.Chat.push({ params: { chatId } }).pipe(Command.asNoop)),
  },
  view: (h) =>
    PageFrame(h, {
      content: [
        h.div.class('flex grow flex-col gap-8 py-4 sm:justify-center').children(
          Greeting(h).class('grow sm:grow-0'),
          AskForm(h, {
            fallback: () => AskFormBroken(h),
            onEmit: { CreatedChat: ({ chatId }) => HomePageMessage.CreatedChatAskForm({ chatId }) },
            props: { chatId: Option.none(), takesAsk: true },
          }),
        ),
      ],
      foot: [AssistantNote(h)],
    }),
})
