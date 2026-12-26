import { Schema } from 'effect'
import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

/*
 * A part that adapts: how does a part change by where it stands?
 *
 *   ChatActions
 *   ├─ ActionButton ··················· no group above ─▶ "Lock chat"
 *   └─ ActionGroup { isDisabled }
 *      ├─ ActionGroup { isCompact }
 *      │  └─ ActionButton ············· short by the inner group, off by the outer ─▶ "Pin"
 *      └─ ActionButton ················ off by the outer group ─▶ "Pin chat"
 *
 * One button in three places, and no caller tells it how to look or whether to work. Which of three
 * ways to take, by what the place changes:
 *   one part, whose caller knows the place    a prop
 *   text or behaviour, at any depth           a shared value: STEP 1 to 3
 *   only the look, at any depth               a CSS variable, set above and read below: STEP 5
 *
 * Read this file from STEP 1 to STEP 5: the group, the button, then the page that places them. Then
 * `chat-actions.css`, and make the change at the end. The markers and `ui/` are explained at the
 * top of the first two lessons.
 *
 * A save of this file reloads the page and keeps what is pinned and locked:
 * `ui/html/internal/hotOn.ts › plain` swaps no component with `shares` or `reads`. The browser's
 * own reload starts unlocked, with nothing pinned.
 *
 * Run it from the repository's root:
 *   bun --bun vitest run --project unit apps/ui-learning/l08-context
 *   make ui-learning-dev, then open `/l08-context` at the URL it prints; `/__workbench/` lists the
 *   cases
 */

/*
 * STEP 1. `ActionGroup` tells every part below it about the place. It has no `view` and no `parts`:
 * the caller draws all of what stands in it.
 *
 * ⚛️ `createContext`, and `<ActionGroupContext value={…}>` around the children.
 * 🔬 `ui/internal/sharedRun.ts › refresh` runs `value`, as for the seventh lesson's group. Here it
 *    is made from the props and the group above, as this one remembers nothing.
 * ⚠️ It adds no element, so there is nothing of it to style. The `div` and its class are the
 *    caller's.
 */
export const ActionGroup = Html.component({
  // Nothing can happen to it, and it has nothing to remember.
  message: Schema.Never,
  model: Schema.Struct({}),
  name: 'ActionGroup',
  // A key that the caller may leave out.
  props: Schema.Struct({
    isCompact: Schema.optionalKey(Schema.Boolean),
    isDisabled: Schema.optionalKey(Schema.Boolean),
  }),
  /*
   * STEP 2. A group reads the group around it, `'self'` being its own kind. The outermost has none
   * above, so the read is `optional`.
   *
   * ⚛️ A provider that calls `useContext` on its own context.
   * 🔬 `ui/internal/sharedRun.ts › nearest`: a reader gets the nearest group's value and no other.
   * ⚠️ So an inner group hides the outer one whole, and passes on only what it says itself. Here
   *    `isDisabled` goes through any depth, and `isCompact` stops at the next group.
   * ⚠️ To turn controls off and no more, the browser has `<fieldset disabled>`, which reaches every
   *    control inside it but those in its first `<legend>`. Here it is a value, so that you see one
   *    go through.
   */
  reads: { outer: { optional: true, provider: 'self' } },
  shares: {
    /*
     * Only a group that reads its own kind needs it: TypeScript can't infer a type from itself.
     * With it `reads` may stand first, though the library's guide asks for `shares` first.
     */
    schema: Schema.Struct({ isCompact: Schema.Boolean, isDisabled: Schema.Boolean }),
    /*
     * `||`, so that a group which says `isDisabled: false` turns on nothing that a group above it
     * turned off.
     * 🧪 Delete `|| (reads.outer?.isDisabled ?? false)`: "turns a button off from two groups up"
     *    fails in both rows, and so does "turns both pins off once the user locks the chat, and
     *    keeps its message". On the page click "Lock chat": "Pin chat" is off, and "Pin" still
     *    works. The undo keeps the chat locked.
     */
    value: ({ props, reads }) => ({
      isCompact: props.isCompact ?? false,
      isDisabled: (props.isDisabled ?? false) || (reads.outer?.isDisabled ?? false),
    }),
  },
}).make({ init: () => ({}), update: ($) => $.model })

const ActionButtonMessage = UiSchema.TaggedEnum({ ClickedButton: {} })

const ActionButtonEvents = UiSchema.TaggedEnum({ Clicked: {} })

/*
 * STEP 3. `ActionButton` works in a group and without one. Its text comes in two halves, as it does
 * not know which place it will get.
 *
 * ⚛️ `useContext`, and the default that `createContext` takes for no provider above.
 * 🔬 `ui/internal/sharedRun.ts › bindAll`: with no group above, a read that is `optional` goes on
 *    and `h.reads.group` is `undefined`, and any other read ends the component.
 * ⚠️ So a mistake is silent: a button that you forget to put in the group stays on while the chat
 *    is locked, and nothing tells you.
 * ⚠️ What fills a slot of the fifth lesson belongs to the caller that fills it: it reads a group
 *    around the panel, and never one that the panel's own view puts around `h.slots.body`, as
 *    React's context would. `ui/internal/sharedRun.ts › above` goes up the path that the devtools
 *    show.
 * 🧪 Write `group: ActionGroup`, the required read of the seventh lesson: the eight tests of
 *    `describe('ChatActions')` fail, as "Lock chat" stands in no group. `make typecheck` refuses
 *    the page too, in `main.ts`. On the page "Lock chat" is gone, and the console says why.
 */
export const ActionButton = Html.component({
  events: ActionButtonEvents,
  message: ActionButtonMessage,
  model: Schema.Struct({}),
  name: 'ActionButton',
  props: Schema.Struct({ target: Schema.String, verb: Schema.String }),
  reads: { group: { optional: true, provider: ActionGroup } },
}).make({
  init: () => ({}),

  update: { ClickedButton: ($) => $.emit(ActionButtonEvents.Clicked()) },

  view: (h) => {
    const { target, verb } = h.props
    const { group } = h.reads
    const isCompact = group?.isCompact ?? false
    const label = `${verb} ${target}`
    return (
      h.button
        .class('action-button')
        // Always whole: whoever hears the page has only the name to tell two short buttons apart.
        .attr('aria-label', label)
        /*
         * ⚠️ The padding goes by the same value as the text. Set by a class of the caller's, "this
         *    place is compact" would be said twice, and the two could disagree.
         * 🧪 Delete this line: "says less in a compact group, and keeps its whole name" fails. On
         *    the page "Pin" is as high as "Pin chat".
         */
        .attr('data-compact', isCompact ? '' : undefined)
        .disabled(group?.isDisabled ?? false)
        .on('click', ActionButtonMessage.ClickedButton())
        .children(isCompact ? verb : label)
    )
  },
})

export const ChatActionsModel = Schema.Struct({
  isChatPinned: Schema.Boolean,
  isLocked: Schema.Boolean,
  isMessagePinned: Schema.Boolean,
})

export const ChatActionsMessage = UiSchema.TaggedEnum({
  ToggledLock: {},
  ToggledPinChat: {},
  ToggledPinMessage: {},
})

/*
 * STEP 4. The page: it says once that the chat is locked, and passes it to no button.
 *
 * ⚛️ With `value={{ isCompact, isDisabled }}` and no `useMemo`, every run of a provider makes a new
 *    object, and each consumer runs again.
 * 🔬 `ui/internal/equal.ts › sharedEqual` compares the two values field by field.
 * ⚡ So a click on "Pin" runs this view and that button's, and no other button's, though both groups
 *    make their value again. "Lock chat" runs all three buttons.
 * 🧪 Put `console.log('button', label)` before the button's `return`: no test fails. In the
 *    browser's console a click on "Pin" prints one line, and one on "Lock chat" three.
 *
 * In the devtools a click on "Pin" is a row `ClickedButton`, then `ToggledPinMessage` of
 * `ChatActions`. Open `ClickedButton`: it says where the button stands,
 * `ChatActions / ActionGroup[] / ActionGroup[] / ActionButton[]`.
 */
export const ChatActions = Html.component({
  message: ChatActionsMessage,
  model: ChatActionsModel,
  name: 'ChatActions',
}).make({
  init: () => ({ isChatPinned: false, isLocked: false, isMessagePinned: false }),

  update: {
    ToggledLock: ($) => $.evolve({ isLocked: (isLocked) => !isLocked }),
    ToggledPinChat: ($) => $.evolve({ isChatPinned: (isPinned) => !isPinned }),
    ToggledPinMessage: ($) => $.evolve({ isMessagePinned: (isPinned) => !isPinned }),
  },

  view: (h, model) =>
    h.section.class('chat-actions').children(
      /*
       * STEP 5. A look can follow the place with no component told of it: this class sets a CSS
       * variable, `.action-button` reads it, and "Lock chat" has no frame.
       *
       * ⚠️ No test sees a look, as the test's host applies no CSS.
       * 🧪 Delete `.class(…)`: "stands the lock's button in the header, which quiets it" fails. On
       *    the page "Lock chat" has a frame like the others.
       * 🧪 Move the whole header into the first group's `div`, and give its button `key: 'lock'`, as
       *    another button stands there: "unlocks a locked chat, and keeps what is pinned" fails. On
       *    the page click "Lock chat": the button that unlocks is off too, and no click on the
       *    page brings it back. The undo does.
       */
      h.header.class('chat-actions__header').children(
        ActionButton(h, {
          onEmit: { Clicked: () => ChatActionsMessage.ToggledLock() },
          props: { target: 'chat', verb: model.isLocked ? 'Unlock' : 'Lock' },
        }),
      ),
      ActionGroup(h, {
        props: { isDisabled: model.isLocked },
        view: () =>
          h.div.class('chat-actions__chat').children(
            h.p.children('A Layer is a recipe: it says how a service is made.'),
            ActionGroup(h, {
              props: { isCompact: true },
              view: () =>
                ActionButton(h, {
                  onEmit: { Clicked: () => ChatActionsMessage.ToggledPinMessage() },
                  props: { target: 'message', verb: model.isMessagePinned ? 'Unpin' : 'Pin' },
                }),
            }),
            ActionButton(h, {
              onEmit: { Clicked: () => ChatActionsMessage.ToggledPinChat() },
              props: { target: 'chat', verb: model.isChatPinned ? 'Unpin' : 'Pin' },
            }),
          ),
      }),
    ),
})

/*
 * The library's own parts are made so. `ui/kit/Fieldset.ts` reads the one around it as STEP 2 does,
 * and `ui/kit/ToggleGroup.ts` reads a `Toolbar` above it, or none, as STEP 3 does.
 *
 * YOUR CHANGE. A group that does not say whether it is compact takes that from the group around it,
 * and one that says so keeps its own word. It is one line of `ActionGroup`.
 *
 * Paste this test at the end of `describe('ActionGroup')` in `__tests__/chat-actions.test.ts`, see
 * its first row fail, and make both pass:
 *
 *   it.effect.each([
 *     { inner: {}, name: 'a silent group is compact too', text: 'Pin' },
 *     { inner: { isCompact: false }, name: 'a group that says no is not', text: 'Pin message' },
 *   ])('in a compact group, $name', ({ inner, text }) =>
 *     Effect.gen(function* () {
 *       const play = yield* drawInGroups({ inner, outer: { isCompact: true } })
 *
 *       yield* play.expect(buttons.pinMessage).toHaveText(text)
 *     }).pipe(Effect.provide(TestHost.layer())),
 *   )
 *
 * To see it on the page, give the chat's group `isCompact: true` and delete the inner group's
 * `props`: both pins say "Pin", and both are small. Undo these two edits after, as "shortens the
 * message's button, and not the chat's" fails while they stand.
 *
 * Your change makes two sentences false, and they are yours to correct: STEP 2's "`isCompact` stops
 * at the next group", and the same claim at the top of the CSS file.
 */
