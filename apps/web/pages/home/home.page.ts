import { Option, Schema } from 'effect'
import { Command, Head, Router, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { ChatId } from '@app-template/domain/chat'
import { Orb, PageFrame } from '@app-template/ui/web-kit'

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
          h.div.class('-mx-2 sm:mx-0').children(
            AskForm(h, {
              fallback: () => AskFormBroken(h),
              onEmit: {
                CreatedChat: ({ chatId }) => HomePageMessage.CreatedChatAskForm({ chatId }),
              },
              props: { chatId: Option.none(), takesAsk: true },
            }),
          ),
        ),
      ],
      foot: [AssistantNote(h)],
    }),
})
