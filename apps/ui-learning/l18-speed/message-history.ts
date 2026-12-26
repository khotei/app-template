import { Array as Arr, Schema, UndefinedOr } from 'effect'
import { UiSchema, UiStruct, type View } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { VirtualList } from 'effect/ui/kit'

/*
 * Speed: what re-renders, and how do I see it?
 *
 *   a key ─▶ update ─▶ a new Model ─▶ the view of `MessageHistory` runs, all of it
 *                                      └─ and for each of 5,000 rows: build it again, or keep it?
 *
 *   rows built by   a key        a pin        a refresh: one message changed, all of them copies
 *   plain           all          all          all
 *   lazy            none         that one     all: `===` tells a copy from its original
 *   component       none         that one     that one: props are compared by value
 *   virtual         those drawn  those drawn  those drawn, about 15
 *
 * To build a row is to call its function. The runtime then compares the new row with the last one,
 * and writes to the page only what differs. So a plain list is never wrong, only at work for
 * nothing.
 *
 * Each row shows a number, how many rows had been built when it was. On the page type in the box
 * under each of the four buttons, pin a message, click "Refresh", and watch which numbers change.
 *
 * ⚛️ `memo`, `useMemo` and `useCallback`, or the compiler that writes them for you, and a library
 *    for long lists. Here every child component is a `memo` already: what is left is one long view.
 *
 * Read this file from STEP 1 to STEP 7, then `render-log.layer.ts`, STEP 8, and the CSS, and
 * make the change at the end of this file. The markers and `ui/` are explained at the top of the
 * first two lessons.
 *
 * A save of this file swaps the code in place and starts the count again. The first row then says
 * 5001, as the swap builds each row twice. While "virtual" is on, the page reloads and keeps the
 * Model. The browser's own reload starts from "plain".
 *
 * Run it from the repository's root:
 *   bun --bun vitest run --project unit apps/ui-learning/l18-speed
 *   make ui-learning-dev, then open `/l18-speed` at the URL it prints; `/__workbench/` lists the
 *   cases
 */

// STEP 1. The Model, and `effect/ui`'s messages to `update`, all known from the lessons before.
const Message = Schema.Struct({
  id: Schema.String,
  isPinned: Schema.Boolean,
  text: Schema.String,
})
type Message = typeof Message.Type
type Messages = ReadonlyArray<Message>

// One of four words. `Drawing.literals`, the array of them, draws the four buttons below.
const Drawing = Schema.Literals(['plain', 'lazy', 'component', 'virtual'])
type Drawing = typeof Drawing.Type

export const MessageHistoryModel = Schema.Struct({
  draft: Schema.String,
  drawing: Drawing,
  messages: Schema.Array(Message),
})

export const MessageHistoryMessage = UiSchema.TaggedEnum({
  ClickedDrawing: { drawing: Drawing },
  ClickedPin: { id: Schema.String },
  ReceivedMessages: { messages: Schema.Array(Message) },
  UpdatedDraft: { text: Schema.String },
})
type H = Html.H<typeof MessageHistoryMessage.Type>

/*
 * STEP 2. One row, the same in all four lists, with the number that shows when it was built.
 *
 * ⚛️ `renders.current += 1` in a component's body, or "Highlight updates" in React's devtools.
 * ⚠️ The number is a probe, for this lesson alone: a view reads its arguments and nothing else, and
 *    this one also counts. An app leaves it out and has STEP 8.
 */
let built = 0

const MessageRow = <M>(h: Html.H<M>, { id, isPinned, text }: Message, onPin: M) => {
  built += 1
  return h.li.key(id).children(
    h.span.class('message-history__text').children(text),
    h.button
      .attrs({ 'aria-label': `Pin ${text}`, 'aria-pressed': `${isPinned}` })
      .on('click', onPin)
      .children('Pin'),
    h.span.class('message-history__built').children(`${built}`),
  )
}

// The row as `MessageHistory` itself draws it, in three of the lists. The fourth has a child do it.
const HistoryRow = (h: H, message: Message) =>
  MessageRow(h, message, MessageHistoryMessage.ClickedPin({ id: message.id }))

// STEP 3. Plain: the row is a piece, as in the fourth lesson, and runs with every run of the view.
const PlainRows = (h: H, messages: Messages) =>
  h.ul.children(Arr.map(messages, (message) => HistoryRow(h, message)))

/*
 * STEP 4. Lazy: `h.lazy(HistoryRow, message)` for `HistoryRow(h, message)`. While the function and
 * each argument are those of the last run, the row is neither built nor compared.
 *
 * ⚛️ `useMemo(() => <Row message={message} />, [message])`, and it may stand in a loop.
 * 🔬 `ui/View.ts › Lazies` keeps the last row under its first argument, and `› sameArgs` compares
 *    the arguments by `===`.
 * ⚠️ Pass the answer, not what it is worked out from. With `h.lazy(Row, message, openId)` a click
 *    on another message builds every row, with `h.lazy(Row, message, message.id === openId)` two.
 *    An object written in the call is new each time, and builds them all on every key: so
 *    `HistoryRow` makes its `effect/ui` message itself.
 *    Three values, `h.lazy(Row, message.id, message.isPinned, message.text)`, keep the row for a
 *    copy too, as `===` compares a text by what it says. With many fields keep the object instead,
 *    in `update`, STEP 7.
 * ⚠️ Two lists in one view that pass the same `message` first, each to a function of its own: the
 *    first keeps its rows, and the second builds all of its own on every key. Where its rows show
 *    no number, only such a test as "reuses each lazy row …" says so.
 * 🧪 Write the function in the call, `h.lazy((h: H, message: Message) => HistoryRow(h, message),
 *    message)`: three tests of a lazy list fail, "a key builds …", "a pin builds …" and "reuses
 *    each lazy row while nothing has changed". On the page "lazy" is now as "plain".
 */
const LazyRows = (h: H, messages: Messages) =>
  h.ul.children(Arr.map(messages, (message) => h.lazy(HistoryRow, message)))

/*
 * STEP 5. Component: a child for each row, whose view runs when its props differ.
 *
 * ⚛️ `memo(Row, isDeepEqual)`, with no `useCallback` around `onEmit`, which is not compared.
 * 🔬 `ui/internal/equal.ts › propsEqual`: by `===`, and where that fails by value. So a copy that
 *    says the same builds nothing here, and a lazy row is built for it.
 * ⚡ The price is the first drawing: each row is an instance with a Model of its own, and the
 *    devtools count 5,001 where they counted 1. Take it for a row that needs what an instance has,
 *    as the third lesson's draft and `fallback`, not for speed alone.
 *
 * It is a child as the third lesson's row: it says what the user asked for, and `MessageHistory`
 * makes its own `effect/ui` message of that. `MessageRow` draws it as it draws the other three.
 */
export const MessageItemMessage = UiSchema.TaggedEnum({ ClickedPin: {} })

export const MessageItemEvents = UiSchema.TaggedEnum({ RequestedPin: {} })

// Exported, though this file alone uses it: without the `export` a save reloads the page while
// "component" is on.
export const MessageItem = Html.component({
  events: MessageItemEvents,
  message: MessageItemMessage,
  model: Schema.Struct({}),
  name: 'MessageItem',
  props: Schema.Struct({ message: Message }),
}).make({
  init: () => ({}),

  update: { ClickedPin: ($) => $.emit(MessageItemEvents.RequestedPin()) },

  view: (h) => MessageRow(h, h.props.message, MessageItemMessage.ClickedPin()),
})

const ComponentRows = (h: H, messages: Messages) =>
  h.ul.children(
    Arr.map(messages, (message) =>
      MessageItem(h, {
        key: message.id,
        onEmit: { RequestedPin: () => MessageHistoryMessage.ClickedPin({ id: message.id }) },
        props: { message },
      }),
    ),
  )

/*
 * STEP 6. Virtual: the library's list, headless as the sixth lesson's menu. It draws the rows in
 * sight and a few on each side, and a padding holds the place of the others.
 *
 * ⚛️ `useVirtualizer` of TanStack Virtual.
 * 🔬 `ui/kit/VirtualList.ts › TrackVirtualList` is a mount on the `ul`, as in the eleventh lesson:
 *    it follows the scroll and measures the rows. `itemSize` is the guess until the first rows are
 *    measured. From then on their average is the guess for the others.
 *    `item` also gives a row its place among all 5,000, `aria-posinset` and `aria-setsize`.
 * ⚡ The only one of the four that also saves the first drawing. A scroll runs the view of
 *    `VirtualList` alone. A key runs that of `MessageHistory` and this one too, as a headless
 *    component runs with its caller. So its few rows are built each time, which costs next to
 *    nothing.
 * ⚠️ The other rows are not in the page, so the browser's own search does not find them.
 * ⚠️ One tall row on top raises that average and moves the place of all the others. Click "Refresh"
 *    ten times, scroll "plain" to the middle and click "virtual": the list jumps by some 350
 *    messages.
 * ⚠️ `scrollContainer` says what scrolls: the nearest element around the list that can. Without it
 *    the list follows the page, and the box below its first rows is empty. No test sees that, as
 *    the test's host has no layout.
 */
const VirtualRows = (h: H, messages: Messages) =>
  VirtualList(h, {
    props: { count: messages.length, itemSize: 40, scrollContainer: 'nearest' },
    view: (virtualList) =>
      virtualList.list(h.ul).children(
        Arr.map(virtualList.items, (index) =>
          // The type asks: an index may have no message. `items` never holds such a one.
          UndefinedOr.map(messages[index], (message) =>
            virtualList.item({ element: HistoryRow(h, message), index }),
          ),
        ),
      ),
  })

// `View.Content` is what a view may return.
const lists = {
  component: ComponentRows,
  lazy: LazyRows,
  plain: PlainRows,
  virtual: VirtualRows,
} as const satisfies Record<
  Drawing,
  (h: H, messages: Messages) => View.Content<typeof MessageHistoryMessage.Type>
>

/*
 * It stands for a server that is asked again: every message is a new object, read from JSON anew,
 * and one says something else, the reply on top, which is still being written.
 */
const buildAnswer = (messages: Messages) =>
  Arr.map(messages, (message, index) => ({
    ...message,
    text: index === 0 ? `${message.text}, and more` : message.text,
  }))

const messageCount = 5000

export const MessageHistory = Html.component({
  message: MessageHistoryMessage,
  model: MessageHistoryModel,
  name: 'MessageHistory',
}).make({
  init: () => ({
    draft: '',
    drawing: 'plain',
    // The newest on top.
    messages: Arr.makeBy(messageCount, (index) => {
      const number = messageCount - index
      return { id: `m${number}`, isPinned: false, text: `Message ${number}` }
    }),
  }),

  /*
   * STEP 7. `update` decides what a lazy row costs: an object it hands on as it was is a row kept.
   *
   * ⚛️ The rule of every reducer, `items.map((item) => (item.id === id ? { ...item, … } : item))`.
   */
  update: {
    ClickedDrawing: ($, { drawing }) => $.evolve({ drawing }),
    /*
     * The array is new, and every message in it but one is the object it was.
     * 🧪 Write `{ ...message }` in place of the last `message`: "a pin builds [ 'Two' ] in a lazy
     *    list" fails. On the page the pin is right, and under "lazy" every number changes.
     */
    ClickedPin: ($, { id }) =>
      $.evolve({
        messages: (messages) =>
          Arr.map(messages, (message) =>
            message.id === id
              ? UiStruct.evolve(message, { isPinned: (isPinned) => !isPinned })
              : message,
          ),
      }),
    /*
     * ⚠️ All copies, so every lazy row is built for one new text. A query's answer is no better:
     *    each refetch hands the view new objects, even where nothing changed. React Query's
     *    `structuralSharing` has no counterpart here. Your change is a small one of your own, for
     *    messages that come to `update`. The view reads a query's rows from the cache, past
     *    `update`: there the three values of STEP 4 keep a row, or a component does.
     */
    ReceivedMessages: ($, { messages }) => $.evolve({ messages }),
    // ⚡ The draft stands here so that a key runs the long view. In a child of its own a key runs
    //    that child's view alone, and none of the lists matters: type a message in
    //    `/l10-big-component`, whose list beside the editor is not run.
    UpdatedDraft: ($, { text }) => $.evolve({ draft: text }),
  },

  // ⚠️ No test sees the classes of this view. Without `message-history__rows` nothing around the
  //    list scrolls but the page, and the buttons scroll away with it.
  view: (h, model) =>
    h.section.class('message-history').children(
      h.label.children(
        'Message',
        h.input
          .value(model.draft)
          .on('input', ({ value }) => MessageHistoryMessage.UpdatedDraft({ text: value })),
      ),
      h.div.class('message-history__controls').children(
        Arr.map(Drawing.literals, (drawing) =>
          h.button
            .attr('aria-pressed', `${model.drawing === drawing}`)
            .on('click', MessageHistoryMessage.ClickedDrawing({ drawing }))
            .children(drawing),
        ),
        h.button
          .on('click', () =>
            MessageHistoryMessage.ReceivedMessages({ messages: buildAnswer(model.messages) }),
          )
          .children('Refresh'),
      ),
      h.p.children('The number: how many rows had been built when this one was.'),
      h.div.class('message-history__rows').children(lists[model.drawing](h, model.messages)),
    ),
})

/*
 * Which one? Take the first that is fast enough, by the log of STEP 8:
 *   plain       a few hundred rows; keep in `update` what did not change, which costs nothing
 *   a child     around what changes often, so that the long view does not run at all
 *   lazy        a long view that runs often for reasons its rows do not share
 *   component   a row that needs a state or a `fallback`; its price is the first drawing
 *   virtual     thousands of rows, where the first drawing is slow too
 *
 * YOUR CHANGE. A refresh builds only the rows whose message says something new, in a lazy list too.
 * It is the row `ReceivedMessages` of `update` alone: for each message that came, hand on the old
 * object where the two are equal, and the new one where they are not.
 * `Schema.toEquivalence(Message)` gives a function that says whether two messages are equal in
 * every field. Leave `buildAnswer` as it is: a server is not yours to change.
 *
 * Paste this test at the end of `describe` in `__tests__/message-history.test.ts`, see it fail, and
 * make it pass:
 *
 *   it.effect('keeps a lazy row whose message comes back unchanged', () =>
 *     Effect.gen(function* () {
 *       const { builtSince, play } = yield* openThree('lazy')
 *
 *       play.root.send({
 *         _tag: 'ReceivedMessages',
 *         messages: [
 *           { id: 'm3', isPinned: false, text: 'Three' },
 *           { id: 'm2', isPinned: false, text: 'Two, edited' },
 *           { id: 'm1', isPinned: true, text: 'One' },
 *           { id: 'm0', isPinned: false, text: 'Zero' },
 *         ],
 *       })
 *
 *       yield* play.expect(Locator.text('Zero')).toExist()
 *       assert.deepStrictEqual(builtSince(), ['Two, edited', 'One', 'Zero'])
 *     }).pipe(Effect.provide(TestHost.layer())),
 *   )
 *
 * Then "a refresh builds … in a lazy list" fails, as it states the slow way: its row expects
 * `['Three, and more']` from now on. Neither test sees where you made the change: three values for
 * `h.lazy`, as STEP 4 has them, pass both too. For this lesson make it in `update`.
 *
 * Comparing by place is enough here. In a list that gains messages on top every place shifts, and
 * the old one is found by its id: `applyChange` in
 * `repos/effect/ai-docs/src/90_ui/04_data/fixtures/NoteSync.ts` does it with a `Map` and a version.
 * It runs inside a query whose answers are a stream, so the view gets the rows already kept.
 */
