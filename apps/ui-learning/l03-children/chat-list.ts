import { Array as Arr, Schema } from 'effect'
import { UiSchema, UiStruct } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { ChatRow } from '#ui-learning/l03-children/chat-row'

/*
 * STEP 5. The list's Model: the titles, which the rows show and the list alone changes.
 *
 * ⚛️ State lifted to the parent. The drafts stay below: the list has no use for them.
 */
export const ChatListModel = Schema.Struct({
  chats: Schema.Array(Schema.Struct({ id: Schema.String, title: Schema.String })),
  // Part of every row's key, in STEP 8. One more, and every row starts again.
  generation: Schema.Number,
})

/*
 * STEP 6. `effect/ui`'s messages to the list's `update`. Two of them are a row's events, renamed.
 *
 * ⚠️ `RequestedRename` came without an id, as a row does not know which chat it is. The list adds
 *    the `id` in `onEmit`, STEP 8.
 */
export const ChatListMessage = UiSchema.TaggedEnum({
  ClickedDiscardAll: {},
  RequestedDeleteChat: { id: Schema.String },
  RequestedRenameChat: { id: Schema.String, title: Schema.String },
})

const discardAllLabel = 'Discard all drafts'

/*
 * STEP 7. `update`: the owner decides.
 *
 * ⚛️ `setChats((chats) => …)`, which only the parent calls.
 */
export const ChatList = Html.component({
  message: ChatListMessage,
  model: ChatListModel,
  name: 'ChatList',
}).make({
  init: () => ({
    chats: [
      { id: 'c1', title: 'Models' },
      { id: 'c2', title: 'Commands' },
      { id: 'c3', title: 'Layers' },
    ],
    generation: 0,
  }),

  update: {
    /*
     * ⚛️ `setGeneration((n) => n + 1)` with `key={generation}`, which resets a component. Here too
     *    a function in place of a field's value gets the old value and returns the new one.
     * 🔬 `ui/UiStruct.ts › applyFields` calls it.
     * ⚠️ The list can't send a row an `effect/ui` message, nor read its draft. This row offers no
     *    other way in, so the list starts the rows again. A row can also act on a changed prop, by
     *    `onPropsChange`: `repos/effect/ai-docs/src/90_ui/05_state/20_resetting-a-draft.ts`.
     */
    ClickedDiscardAll: ($) => $.evolve({ generation: (generation) => generation + 1 }),
    RequestedDeleteChat: ($, { id }) =>
      $.evolve({ chats: (chats) => Arr.filter(chats, (chat) => chat.id !== id) }),
    /*
     * A title that another chat has is refused: the same Model comes back, and the row, which holds
     * no copy, shows the old title. A chat's own title, saved unchanged, ends the same way.
     * `UiStruct.evolve` does for one chat what `$.evolve` does for the Model.
     * 🧪 Return the `$.evolve(…)` alone: "keeps the title when another chat has the new one" fails.
     *    On the page two chats are named "Layers", and stay so after the undo, until you reload the
     *    page in the browser.
     */
    RequestedRenameChat: ($, { id, title }) =>
      Arr.some($.model.chats, (chat) => chat.title === title)
        ? $.model
        : $.evolve({
            chats: (chats) =>
              Arr.map(chats, (chat) => (chat.id === id ? UiStruct.evolve(chat, { title }) : chat)),
          }),
  },

  /*
   * STEP 8. The rows: a child is the component called with this view's `h`.
   *
   * ⚛️ `<ChatRow key={…} title={…} onRename={…} />`, each inside an error boundary of its own.
   * ⚠️ A save of either file swaps the code in place, and an open draft stays. The page reloads
   *    when the save adds an element beside the list, writes `h.ol` for `h.ul` or changes a key:
   *    `ui/html/internal/hotOn.ts › reuses`. The drafts come back after it, unless their key
   *    changed. A save of `chat-row.ts` while a row is broken reloads too, and brings it back.
   *
   * In the devtools each row is an instance of its own, `ChatRow[c1:0]` under `ChatList`. A rename
   * reads `SubmittedDraft` on the row, then `RequestedRenameChat` on the list. A row that breaks
   * reads `Failed update`, then `Unmounted`.
   */
  view: (h, model) =>
    h.section.class('chat-list').children(
      h.ul.children(
        Arr.map(model.chats, ({ id, title }) =>
          ChatRow(h, {
            /*
             * What stands in a broken row's place.
             * ⚛️ React's boundary catches an error of a render, a `useReducer` reducer's included,
             *    and misses an event handler's. Here a throw in the row's `update`, in its handler
             *    or in its view ends that row alone.
             * 🔬 `ui/internal/kernel.ts › fail` closes the row and draws this where it stood.
             * ⚠️ It stays until the row's key changes, so the text says how to change it.
             * 🧪 Delete `fallback`: "shows a broken row's fallback and keeps the others" fails, and
             *    so does "brings a broken row back once the drafts are discarded". On the page the
             *    broken row is gone, with nothing in its place.
             */
            fallback: () =>
              h.li
                .class('chat-list__broken')
                .attr('role', 'alert')
                .children(`"${title}" broke. ${discardAllLabel} to bring it back.`),
            /*
             * Which row is which from one run of the view to the next.
             * 🔬 `ui/internal/kernel.ts › pairs`: the same key keeps the row with its draft, another
             *    key ends it and starts a new one from `init`.
             * ⚠️ Without a `key` React warns. Here a second row is an error, and it ends the list.
             * 🧪 Take the index, `({ id, title }, index) =>`, and write it here in place of `id`:
             *    "keeps a draft with its chat once the row above goes" fails. The save reloads the
             *    page and closes the drafts. Then rename "Commands", type "Work" and delete
             *    "Models": "Work" is now the draft of "Layers".
             * 🧪 Delete `:${model.generation}`: "closes every draft once they are discarded" fails,
             *    and so does "brings a broken row back once the drafts are discarded". The save
             *    reloads the page and closes the drafts. Then open one and discard: it stays open.
             */
            key: `${id}:${model.generation}`,
            /*
             * From the row's events to the list's messages, a line for each event.
             * ⚠️ Without `onEmit` the list still compiles and hears nothing.
             * ⚠️ What stands here is the list's code. A throw in it, or in the list's own `update`,
             *    ends the list, which is the whole page.
             * 🔬 `ui/internal/kernel.ts › applied` calls it, and a throw there fails the parent.
             * ⚡ It is a new object on every run, and needs no `useCallback`: a row runs again only
             *    when its props differ by value, `ui/internal/equal.ts › propsEqual`. A keystroke
             *    runs that row's view alone; a rename the list's and that row's, once each; a
             *    refused rename that row's; a delete the list's alone.
             */
            onEmit: {
              RequestedDelete: () => ChatListMessage.RequestedDeleteChat({ id }),
              RequestedRename: (event) =>
                ChatListMessage.RequestedRenameChat({ id, title: event.title }),
            },
            props: { title },
          }),
        ),
      ),
      h.button.on('click', ChatListMessage.ClickedDiscardAll()).children(discardAllLabel),
    ),
})

/*
 * YOUR CHANGE. A blank title is refused, as a taken one is: the draft closes and the old title is
 * back.
 *
 * Paste this test at the end of `describe` in `__tests__/chat-list.test.ts`, see it fail, decide
 * which of the two components should refuse, and make it pass with one condition:
 *
 *   it.effect('keeps the title when the new one is blank', () =>
 *     Effect.gen(function* () {
 *       const play = yield* renameModels('   ')
 *
 *       yield* play.expect(HtmlLocator.role('button', { name: 'Rename Models' })).toExist()
 *     }).pipe(Effect.provide(TestHost.layer())),
 *   )
 *
 * Either place passes. The list is the better one: it owns the title, so no other caller gets past
 * it.
 */
