import { Option, Schema, String as Str } from 'effect'
import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

/*
 * Children: how do a list and its rows talk, and who owns a value?
 *
 *   ChatList, owns the titles ──props { title }──────────────▶ ChatRow, owns its draft
 *             ◀─RequestedRenameChat { id, title }── onEmit ◀── RequestedRename { title }
 *
 *   rename "Layers" to "please fail" ─▶ update throws ─▶ that row's fallback, the others stay
 *   "Discard all drafts" ─▶ generation + 1 ─▶ every key is new ─▶ every row starts again
 *
 * Read this file, STEP 1 to 4, then `chat-list.ts`, STEP 5 to 8, and make the change at its end.
 * The markers and `ui/` are explained at the top of the first two lessons.
 *
 * Run it from the repository's root:
 *   bun --bun vitest run --project unit apps/ui-learning/l03-children
 *   make ui-learning-dev, then open `/l03-children` at the URL it prints; `/__workbench/` lists the
 *   cases
 */

/*
 * STEP 1. The row's Model: only what nobody outside the row decides, the title being typed.
 *
 * ⚛️ State kept in the row and not lifted. `none` is a resting row, `some` one being renamed.
 * ⚠️ No copy of the title, as in `useState(props.title)`: once the list refuses a new title, the
 *    row would show the refused one, and the list would still hold the old one.
 */
export const ChatRowModel = Schema.Struct({ draft: Schema.Option(Schema.String) })

/*
 * STEP 2. The messages: `effect/ui`'s to the row's own `update`, not what a user says in a chat.
 *
 * ⚠️ Only the row sends them. The list can't, so it has no way to open or close a draft by one.
 */
export const ChatRowMessage = UiSchema.TaggedEnum({
  ClickedDelete: {},
  ClickedRename: {},
  SubmittedDraft: {},
  UpdatedDraft: { text: Schema.String },
})

/*
 * STEP 3. The events: what the row tells whoever renders it.
 *
 * ⚛️ The callback props `onRename` and `onDelete`. The row calls nothing: it says what the user
 *    asked for, and does not know who hears it.
 * ⚠️ `Requested…`, never `Renamed`: the list may refuse.
 */
export const ChatRowEvents = UiSchema.TaggedEnum({
  RequestedDelete: {},
  RequestedRename: { title: Schema.String },
})

/*
 * STEP 4. The row. `props` is a Schema, as the Model is, and `events` lists what `$.emit` takes.
 *
 * ⚛️ No stale closure: `$.props` in `update` and `h.props` in the view hold the props of now.
 * 🔬 `ui/internal/kernel.ts › deliver` hands `update` the Model and the props the row has at that
 *    moment. Once `update` has returned, `› applied` gives its events to the parent, one by one.
 */
export const ChatRow = Html.component({
  events: ChatRowEvents,
  message: ChatRowMessage,
  model: ChatRowModel,
  name: 'ChatRow',
  props: Schema.Struct({ title: Schema.String }),
}).make({
  init: () => ({ draft: Option.none() }),

  update: {
    // `$.emit` alone keeps the Model: the row goes away only if the list takes its chat out.
    ClickedDelete: ($) => $.emit(ChatRowEvents.RequestedDelete()),
    /*
     * 🧪 Write `Option.some('')` in place of the title: "opens the draft on the chat's title"
     *    fails. On the page the box opens empty.
     */
    ClickedRename: ($) => $.set({ draft: Option.some($.props.title) }),
    /*
     * The message carries no text: the Model has the draft of now, and a copy in the message would
     * be the one the view last drew.
     *
     * The `throw` is a bug put here on purpose, so that you can break a row: save a title that
     * holds "fail". STEP 8 shows what the list does about it.
     * 🧪 Delete `.emit(…)`: "closes the draft and asks for its title" fails, and so does "shows the
     *    new title once a row is renamed". On the page the old title comes back.
     */
    SubmittedDraft: ($) =>
      Option.match($.model.draft, {
        // A second submit in the same moment, before the view took the form away.
        onNone: () => $.model,
        onSome: (title) => {
          if (Str.includes(title, 'fail')) throw new Error('This row breaks on purpose')
          return $.set({ draft: Option.none() }).emit(ChatRowEvents.RequestedRename({ title }))
        },
      }),
    UpdatedDraft: ($, { text }) => $.evolve({ draft: Option.some(text) }),
  },

  // Each label names its chat, or a screen reader reads three buttons that are all "Rename".
  view: (h, model) =>
    h.li.class('chat-row').children(
      Option.match(model.draft, {
        onNone: () => [
          h.span.class('chat-row__title').children(h.props.title),
          h.button
            .attr('aria-label', `Rename ${h.props.title}`)
            .on('click', ChatRowMessage.ClickedRename())
            .children('Rename'),
          h.button
            .attrs({ 'aria-label': `Delete ${h.props.title}`, 'data-quiet': '' })
            .on('click', ChatRowMessage.ClickedDelete())
            .children('Delete'),
        ],
        onSome: (draft) =>
          h.form.on('submit', ChatRowMessage.SubmittedDraft()).children(
            // ⚠️ The box does not take the focus. It went with the button that had it.
            h.input
              .attr('aria-label', `New title of ${h.props.title}`)
              .value(draft)
              .on('input', ({ value }) => ChatRowMessage.UpdatedDraft({ text: value })),
            h.button.attr('aria-label', `Save ${h.props.title}`).children('Save'),
          ),
      }),
    ),
})
