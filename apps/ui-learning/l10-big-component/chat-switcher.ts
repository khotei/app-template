import { Array as Arr, Option, pipe, Schema, String as Str } from 'effect'
import { Component, UiSchema, UiStruct } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { MessageEditor } from '#ui-learning/l10-big-component/message-editor'

/*
 * A big component: how is one large unit split?
 *
 *   what you cut out                 what it becomes                          where
 *   markup that reads the Model      a fragment, `Def.fragment(…)`            STEP 4
 *   a long row of `update`           a slice, `Def.update('Tag', …)`          STEP 3
 *   what two rows both do            an update function, `Def.update(…)`      STEP 3
 *   a state nobody else reads        a child, in a file of its own            STEP 6
 *   … that outlives its markup       a bound child, `Component.childMany`     STEP 2
 *
 *   ChatSwitcher ─┬─ ChatNav, ChatSection    fragments: calls, no instance, one Model for both
 *                 ├─ MessageEditor[c1] ─┐
 *                 ├─ MessageEditor[c2] ─┼─  bound: all three run, and the view places the open one
 *                 └─ MessageEditor[c3] ─┘
 *
 * ⚛️ Subcomponents with ten props each, custom hooks such as `useSearch`, and `<Activity>` around
 *    what keeps its state while it is hidden.
 *
 * Read this file from STEP 1 to STEP 5, then `message-editor.ts`, STEP 6, and the CSS of both, and
 * make the change at the end of this file. The markers and `ui/` are explained at the top of the
 * first two lessons.
 *
 * A save of either file swaps the code in place, and every draft stays, a hidden one too. The page
 * reloads when the save changes which children are bound or what stands around the editor:
 * `ui/html/internal/hotOn.ts › keepsChildren`. The browser's own reload starts with no chat open.
 *
 * Run it from the repository's root:
 *   bun --bun vitest run --project unit apps/ui-learning/l10-big-component
 *   make ui-learning-dev, then open `/l10-big-component` at the URL it prints; `/__workbench/`
 *   lists the cases
 */

/*
 * STEP 1. The Model: what two parts of the screen read, and only that.
 *
 * ⚛️ State lifted to the parent. `open` marks a chat in the list and picks the one beside it.
 * ⚠️ The drafts are not here, as only their own editor reads them. A `drafts` field would work too,
 *    and then every key typed into a draft would run this whole view.
 */
const Chat = Schema.Struct({
  id: Schema.String,
  messages: Schema.Array(Schema.String),
  title: Schema.String,
})
type Chat = typeof Chat.Type

export const ChatSwitcherModel = Schema.Struct({
  chats: Schema.Array(Chat),
  open: Schema.Option(Schema.String),
  search: Schema.String,
})
type ChatSwitcherModel = typeof ChatSwitcherModel.Type

// `effect/ui`'s messages to `update`. Only `RequestedSendMessage` is about what a user says.
export const ChatSwitcherMessage = UiSchema.TaggedEnum({
  ClickedChat: { id: Schema.String },
  ClickedClear: {},
  RequestedSendMessage: { id: Schema.String, text: Schema.String },
  UpdatedSearch: { text: Schema.String },
})

/*
 * STEP 2. The definition, apart from the component. Until now `Html.component({…}).make({…})` was
 * one expression. Here the first call has a name of its own, `ChatSwitcherDef`, the `Def` of the
 * table above, and the pieces below take their types from it.
 *
 * 🔬 `ui/Component.ts › Definition` is what the first call returns: `update`, `fragment` and `make`
 *    are its methods.
 * ⚠️ Not from the finished component: `ChatSwitcher.definition.fragment(…)` does not compile, as
 *    the type of `ChatSwitcher` is read off its view, and the view calls the fragment.
 */
const ChatSwitcherDef = Html.component({
  /*
   * The bound children: an editor for each chat, from the first moment, on the page or not.
   *
   * ⚛️ `<Activity mode="hidden">` hides the DOM and stops the effects. Here it is the other way
   *    round: the DOM goes, and the Model stays, with whatever Command is running.
   * 🔬 `ui/internal/boundRun.ts › diff`: after each update of the switcher a new key starts an
   *    editor, and a key that is gone ends its own.
   * ⚠️ So what only the DOM knew is lost: the caret, the focus, how far a box was scrolled.
   * ⚠️ All of them run, shown or not: right for a few chats, wrong for the rows of a long list.
   * 🧪 Bind the open chat alone, `keys: Option.toArray(model.open)`: "keeps the draft of a chat
   *    while another one is open" fails. On the page type "Half a" into Models, open Layers, then
   *    Models: the box is empty.
   */
  children: ({ model }) => ({
    editors: Component.childMany(MessageEditor, {
      keys: Arr.map(model.chats, ({ id }) => id),
      // As in the third lesson, with the child's key as a second argument: it says which chat.
      onEmit: {
        RequestedSend: ({ text }, id) => ChatSwitcherMessage.RequestedSendMessage({ id, text }),
      },
    }),
  }),
  message: ChatSwitcherMessage,
  model: ChatSwitcherModel,
  name: 'ChatSwitcher',
})

/*
 * STEP 3. `update`, cut into pieces. One with no tag fits any row of the table in STEP 5. One with
 * a tag, the name of one `effect/ui` message, is a slice, and fits only the row of that tag. A row
 * of one line stays in the table.
 *
 * ⚛️ A `useSearch` hook and Redux Toolkit's `createSlice` each bring a state of their own. A slice
 *    here has none: it is a function of the one Model, so two of them can never disagree.
 */
const clearSearch = ChatSwitcherDef.update(($) => $.evolve({ search: '' }))

/*
 * The chat was found and written in, so the search is over. `$.combine` runs its functions in
 * order, and what clearing a search means is written once, for this row and for "Clear".
 *
 * 🔬 `ui/Component.ts › UpdateProto`: `combine` hands each function a `$` with the Model that the
 *    one before returned, and keeps the Commands and events of all.
 * ⚠️ So the second function needs a `$` of its own. With `() => $.evolve({…})` it compiles, starts
 *    from the Model before `clearSearch`, and the old search is back.
 * ⚠️ Not on a pick in the list: the list would grow under the pointer, and the second click of a
 *    double click would open another chat.
 * 🧪 Delete `clearSearch,`: "empties the search once the user sends a message" fails. On the page
 *    search for "lay", open Layers and send "Hi": the list still shows Layers alone.
 */
const addMessage = ChatSwitcherDef.update('RequestedSendMessage', ($, { id, text }) =>
  $.combine(clearSearch, ($) =>
    $.evolve({
      chats: (chats) =>
        Arr.map(chats, (chat) =>
          chat.id === id
            ? UiStruct.evolve(chat, { messages: (messages) => Arr.append(messages, text) })
            : chat,
        ),
    }),
  ),
)

// What the view looks up in the Model, each time it runs.
const findChats = ({ chats, search }: ChatSwitcherModel) => {
  const wanted = pipe(search, Str.trim, Str.toLowerCase)
  return Arr.filter(chats, ({ title }) => pipe(title, Str.toLowerCase, Str.includes(wanted)))
}

// None open stays none, and so does an id that no chat has: "Pick a chat." shows for both.
const findOpenChat = ({ chats, open }: ChatSwitcherModel) =>
  Option.flatMap(open, (wanted) => Arr.findFirst(chats, ({ id }) => id === wanted))

/*
 * STEP 4. The view, cut into fragments: functions of this component's `h` and what else they need.
 *
 * ⚛️ `const renderNav = () => …` inside the component. As a component `<ChatNav>` would take three
 *    values and three callbacks as props. As a fragment it sends the switcher's `effect/ui`
 *    messages itself.
 * 🔬 `ui/Component.ts › Definition.fragment` only gives `h` its type, and hands the function back.
 * ⚠️ So it fits this component alone. A piece for many callers takes `Html.H<M>`, as in the fourth
 *    lesson, and that `h` has no `h.children`.
 * ⚡ Fragments are cut for the reader, not for speed: with a chat open, a key in the search box runs
 *    the view and both fragments. The child is what buys speed: a key in the editor runs the
 *    editor's view alone, and a key in the search box does not run it.
 */
const ChatNav = ChatSwitcherDef.fragment((h, model: ChatSwitcherModel) =>
  h.nav.class('chat-switcher__nav').children(
    h.input
      .attr('placeholder', 'Search chats')
      .value(model.search)
      .on('input', ({ value }) => ChatSwitcherMessage.UpdatedSearch({ text: value })),
    h.button.on('click', ChatSwitcherMessage.ClickedClear()).children('Clear'),
    h.ul.children(
      Arr.map(findChats(model), ({ id, title }) =>
        h.li.children(
          h.button
            .attr('aria-current', Option.contains(model.open, id) ? 'true' : undefined)
            .on('click', ChatSwitcherMessage.ClickedChat({ id }))
            .children(title),
        ),
      ),
    ),
  ),
)

/*
 * ⚛️ `key={chat.id}`. A fragment is no instance, so nothing else tells one chat's elements from
 *    another's: `ui/internal/kernel.ts › pairs`.
 * 🧪 Delete `.key(id)`: "draws another chat with elements of its own" fails. On the page send eight
 *    messages in Models and eight in Layers, scroll up and open Models: it is scrolled up too.
 */
const ChatSection = ChatSwitcherDef.fragment((h, { id, messages, title }: Chat) =>
  h.section
    .key(id)
    .class('chat-switcher__chat')
    .children(
      h.h2.children(title),
      h.div
        .class('chat-switcher__messages')
        .children(h.ul.children(Arr.map(messages, (message) => h.li.children(message)))),
      /*
       * The place of a bound child: only where it shows. Its key, props and `onEmit` are in STEP 2.
       * It may also be what fills a slot, and then outlives the closed panel of the fifth lesson.
       *
       * ⚠️ A string that is no bound key places nothing, in silence: `h.children.editors(title)`
       *    compiles, and the chat has no box.
       * 🧪 Put an ordinary child here, its key not `id`, which a bound editor has already:
       *      MessageEditor(h, {
       *        key: `plain ${id}`,
       *        onEmit: {
       *          RequestedSend: ({ text }) =>
       *            ChatSwitcherMessage.RequestedSendMessage({ id, text }),
       *        },
       *      }),
       *    "keeps the draft of a chat while another one is open" fails. On the page the draft is
       *    lost as in STEP 2: an ordinary child ends when the view leaves it out.
       */
      h.children.editors(id),
    ),
)

// The view itself, a piece too: `Def.view` types it as `Def.fragment` does the others.
const chatSwitcherView = ChatSwitcherDef.view((h, model) =>
  h.div.class('chat-switcher').children(
    ChatNav(h, model),
    Option.match(findOpenChat(model), {
      onNone: () => h.p.class('chat-switcher__empty').children('Pick a chat.'),
      onSome: (chat) => ChatSection(h, chat),
    }),
  ),
)

/*
 * STEP 5. `make` puts the pieces together, and reads as a table of contents.
 *
 * In the devtools the *Everything* list has four rows `Mounted` before any chat is open: the
 * switcher and its three editors. Opening another chat is `ClickedChat`, then `Placed` for its
 * editor and `Unplaced` for the one that left. An ordinary child reads `Mounted` and `Unmounted`.
 */
export const ChatSwitcher = ChatSwitcherDef.make({
  init: () => ({
    chats: [
      { id: 'c1', messages: [], title: 'Models' },
      { id: 'c2', messages: [], title: 'Commands' },
      { id: 'c3', messages: [], title: 'Layers' },
    ],
    open: Option.none(),
    search: '',
  }),

  update: {
    ClickedChat: ($, { id }) => $.evolve({ open: Option.some(id) }),
    ClickedClear: clearSearch,
    RequestedSendMessage: addMessage,
    UpdatedSearch: ($, { text }) => $.evolve({ search: text }),
  },

  view: chatSwitcherView,
})

/*
 * Which file does a piece go to? It stays in its component's file, with the Commands that component
 * runs. A child has a file of its own. When this file is too long to read, the component gets a
 * folder of its name, and the imports go one way: definition ◀── fragments ◀── component. An app's
 * folders are drawn in `repos/effect/ai-docs/src/90_ui/02_composition/70_project-structure.ts`.
 *
 * ⚠️ A piece of `update` exported as it stands runs, but `make typecheck` refuses it with TS4023:
 *    its inferred type names `UpdateBase`, which the library does not export. With a type written
 *    out, by `Component.Update` and `Component.Step`, it can go to another file.
 *
 * YOUR CHANGE. A "Delete" button under the title of the open chat: the chat goes, with its draft,
 * no chat is open, and the search empties, as after a sent message. It takes a new `effect/ui`
 * message, a slice of yours built with `$.combine`, its row in STEP 5, and the button in
 * `ChatSection`.
 *
 * Paste this test at the end of `describe` in `__tests__/chat-switcher.test.ts`, see it fail, and
 * make it pass:
 *
 *   it.effect('deletes the open chat and empties the search', () =>
 *     Effect.gen(function* () {
 *       const play = yield* HtmlPlay.fromCase(ChatSwitcherCases.open)
 *       yield* play.click(chats.layers)
 *       yield* play.type(search, 'lay')
 *
 *       yield* play.click(
 *         HtmlLocator.role('button', { name: 'Delete' }).pipe(
 *           Locator.inside(Locator.className('chat-switcher__chat')),
 *         ),
 *       )
 *
 *       assert.deepStrictEqual(play.root.model(), {
 *         chats: [
 *           { id: 'c1', messages: [], title: 'Models' },
 *           { id: 'c2', messages: ['What is a Command?'], title: 'Commands' },
 *         ],
 *         open: Option.none(),
 *         search: '',
 *       })
 *       yield* play.expect(Locator.text('Pick a chat.')).toExist()
 *     }).pipe(Effect.provide(TestHost.layer())),
 *   )
 *
 * Write the `effect/ui` message and its row together, or the compiler reports a page of errors. No
 * line of yours ends the editor: its key is gone, so the runtime does, and the devtools show
 * `Unmounted` of `MessageEditor[c2]` when the chat is Commands. The browser draws the button in its
 * own style, across the whole card: a rule at the end of the CSS, `justify-self: start`, gives it
 * its place. The test can't see whether you used `$.combine`.
 *
 * ⚠️ After a Delete the focus falls to the page's body, as the button that had it is gone. The
 *    sixth lesson's `HtmlCommand.focus` would give it a place.
 */
