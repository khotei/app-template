import { pipe, Schema, String as Str } from 'effect'
import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

/*
 * STEP 6. The child, cut out of the switcher because nobody else reads its draft. Nothing in it is
 * new, and nothing in it says that it is bound: the parent decides that.
 *
 * ⚠️ The parent can't read the draft, and hears only what the editor emits.
 */
export const MessageEditorModel = Schema.Struct({ draft: Schema.String })

export const MessageEditorMessage = UiSchema.TaggedEnum({
  SubmittedDraft: {},
  UpdatedDraft: { text: Schema.String },
})

export const MessageEditorEvents = UiSchema.TaggedEnum({ RequestedSend: { text: Schema.String } })

const isBlank = (text: string) => pipe(text, Str.trim, Str.isEmpty)

export const MessageEditor = Html.component({
  events: MessageEditorEvents,
  message: MessageEditorMessage,
  model: MessageEditorModel,
  name: 'MessageEditor',
}).make({
  init: () => ({ draft: '' }),

  update: {
    SubmittedDraft: ($) =>
      isBlank($.model.draft)
        ? $.model
        : $.set({ draft: '' }).emit(MessageEditorEvents.RequestedSend({ text: $.model.draft })),
    UpdatedDraft: ($, { text }) => $.evolve({ draft: text }),
  },

  view: (h, model) =>
    h.form
      .class('message-editor')
      .on('submit', MessageEditorMessage.SubmittedDraft())
      .children(
        h.input
          .attr('aria-label', 'Message')
          .value(model.draft)
          .on('input', ({ value }) => MessageEditorMessage.UpdatedDraft({ text: value })),
        h.button.children('Send'),
      ),
})
