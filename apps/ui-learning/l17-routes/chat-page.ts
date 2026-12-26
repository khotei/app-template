import { Array as Arr, Record, Schema } from 'effect'
import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { ChatId } from '#ui-learning/api/chat.model'
import { ChatRoute, chatTitles } from '#ui-learning/l17-routes/chat-route'

/*
 * STEP 7. A page: an ordinary component, which knows of the Router only that it has links. Its
 * draft is in no address, so it is in the Model, and Back brings it back, but for the reload of
 * STEP 2.
 *
 * ⚛️ `useState`, gone once the page unmounts, or a draft copied into `sessionStorage` by hand.
 * 🔬 `ui/Router.ts › leave`: before an address is left, the Router saves the Model of every
 *    component on the page under that step of the history. Back mounts the page with it.
 * ⚠️ Under the step, not under the address. Type into Models, open Commands, and click "Models":
 *    the box is empty, as a link makes a new step. Press Back twice, and the text is there.
 * 🧪 Add `restore: false` after `props`: "brings the draft of a chat back with Back" fails. A page
 *    with a password in its Model wants that, or a function in its place that empties one field.
 */
export const ChatPageModel = Schema.Struct({ draft: Schema.String })

export const ChatPageMessage = UiSchema.TaggedEnum({ UpdatedDraft: { text: Schema.String } })

const draftId = 'chat-page-draft'

export const ChatPage = Html.component({
  message: ChatPageMessage,
  model: ChatPageModel,
  name: 'ChatPage',
  props: Schema.Struct({ chatId: ChatId }),
}).make({
  init: () => ({ draft: '' }),

  update: { UpdatedDraft: ($, { text }) => $.evolve({ draft: text }) },

  view: (h, model) =>
    h.article.class('chat-page').children(
      h.h2.children(chatTitles[h.props.chatId]),
      h.label.attr('for', draftId).children('Message'),
      h.textarea
        .attr('id', draftId)
        .value(model.draft)
        .on('input', ({ value }) => ChatPageMessage.UpdatedDraft({ text: value })),
      /*
       * The open chat stays in the row, marked. With it left out the others would move up, and the
       * second click of a double click would open one more chat.
       *
       * An app takes `NavigationLinks` from `effect/ui/kit`: it marks the link of the open page,
       * and the arrow keys walk its row.
       */
      h.nav.attr('aria-label', 'Chats').children(
        Arr.map(Record.keys(chatTitles), (chatId) =>
          h.a
            .attrs({
              'aria-current': chatId === h.props.chatId ? 'page' : undefined,
              href: ChatRoute.Chat.href({ params: { chatId } }),
            })
            .children(chatTitles[chatId]),
        ),
      ),
    ),
})
