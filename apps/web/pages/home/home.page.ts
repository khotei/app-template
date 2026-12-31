import { Option, Schema } from 'effect'
import { Command, Head, Router, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { ChatId } from '@app-template/domain/chat'
import { PageFrame } from '@app-template/ui/web-kit'

import { AskFormBroken, AssistantNote } from '#chat'
import { Greeting, NewChatForm } from '#features/new-chat'
import { PagesRoute } from '#pages/pages.route'

const HomePageMessage = UiSchema.TaggedEnum({ CreatedChatNewChatForm: { chatId: ChatId } })

const PagesNavigation = Router.navigable(PagesRoute)

/** Lit itself, beside a rail. */
export const homeLayout = { light: 'main', sidePanel: 'rail' } as const

/** `/`: the form that asks in a new chat, which then opens at its own address. */
export const HomePage = Html.component({
  message: HomePageMessage,
  model: Schema.Struct({}),
  name: 'HomePage',
}).make({
  head: () => [Head.title('New chat')],
  init: () => ({}),
  update: {
    CreatedChatNewChatForm: ($, { chatId }) =>
      $.run(PagesNavigation.Chat.push({ params: { chatId } }).pipe(Command.asNoop)),
  },
  view: (h) =>
    PageFrame(h, {
      content: [
        h.div.class('flex grow flex-col gap-8 py-4 sm:justify-center').children(
          Greeting(h).class('grow sm:grow-0'),
          h.div.class('-mx-2 sm:mx-0').children(
            NewChatForm(h, {
              fallback: () => AskFormBroken(h),
              onEmit: {
                CreatedChat: ({ chatId }) => HomePageMessage.CreatedChatNewChatForm({ chatId }),
              },
              props: { chatId: Option.none(), takesAsk: true },
            }),
          ),
        ),
      ],
      foot: [AssistantNote(h)],
    }),
})
