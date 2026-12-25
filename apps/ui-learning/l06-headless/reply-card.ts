import { Array as Arr, Option, Schema, UndefinedOr } from 'effect'
import { Component, UiSchema } from 'effect/ui'
import { Html, HtmlCommand } from 'effect/ui/html'
import { ListNavigation } from 'effect/ui/kit'

/*
 * Behaviour without markup: what does Radix become?
 *
 *   opening: the browser acts first, the Model follows
 *   click on the button ─▶ browser opens the popup ─toggle─▶ ToggledPopup ─┬─ open: true
 *                                                                          └─ focus the first item
 *   a pick: the Model acts first, the browser follows
 *   click on an item ─▶ ClickedItem ─┬─ open: false ────▶ the popup closes
 *                                    ├─ Picked ─onEmit──▶ ReplyCard ─▶ "You asked: …"
 *                                    └─ focus the button, a Command
 *
 *   Radix                               here
 *   DropdownMenu.Root                   Menu(h, { props, onEmit, view })
 *   <Trigger asChild><button>           menu.trigger(h.button)
 *   Portal and DismissableLayer         the browser's popover, .popover('auto', open)
 *   RovingFocus                         ListNavigation, PressedKey and a ref for each item
 *   Popper                              the caller's CSS, position-area
 *
 * A headless component has behaviour, ARIA and focus, and no markup: its caller draws all of it,
 * where the fifth lesson's panel owned the frame and left holes in it.
 *
 * Read this file from STEP 1 to STEP 6: `Menu`, which knows nothing of replies, then `ReplyCard`,
 * which draws it. Then `reply-card.css`, and make the change at the end. The markers and `ui/` are
 * explained at the top of the first two lessons.
 *
 * A save of this file reloads the page and keeps both Models, so a menu left open is open again:
 * `ui/html/internal/hotOn.ts › plain` swaps no component with `parts`. The browser's own reload
 * starts closed, with no ask.
 *
 * Run it from the repository's root:
 *   bun --bun vitest run --project unit apps/ui-learning/l06-headless
 *   make ui-learning-dev, then open `/l06-headless` at the URL it prints; `/__workbench/` lists the
 *   cases
 */

/*
 * STEP 1. What can happen to the menu, as `effect/ui`'s messages to its own `update`, and the one
 * event it has for its caller.
 *
 * ⚛️ The `onSelect` prop becomes the event `Picked`.
 * ⚠️ The caller gets no event for a key, an opening or a closing: they are the menu's own.
 */
const MenuMessage = UiSchema.TaggedEnum({
  ClickedItem: { item: Schema.String },
  PressedKey: { item: Schema.String, key: Schema.String },
  ToggledPopup: { open: Schema.Boolean },
})

const MenuEvents = UiSchema.TaggedEnum({ Picked: { item: Schema.String } })

/*
 * STEP 2. Two refs: how `update` names an element that the caller drew.
 *
 * ⚛️ `useRef`, with `forwardRef` to reach into another component.
 * 🔬 `ui/Renderer.ts › refAt`: a ref is a name and holds no node. `Item.at('Give an example')` is
 *    the name `Menu.item[Give an example]`, and `ui/internal/refs.ts › find` looks for it among the
 *    elements of this one `Menu`.
 * ⚠️ So there is no `.current` to read, and a name that no element has finds nothing, in silence.
 */
const Trigger = Html.ref('Menu.trigger', 'button')
const Item = Html.ref('Menu.item', 'button')

/*
 * STEP 3. `Menu`: a Model and an `update` as ever, and `parts` in place of a `view`.
 *
 * ⚛️ A hook of your own, `useMenu`, that keeps the state and returns prop getters.
 * 🔬 `ui/Component.ts › Headless` is its type.
 * ⚠️ With no `view` it can't be mounted, nor be a case of the workbench: neither compiles. Its
 *    caller can.
 */
export const Menu = Html.component({
  events: MenuEvents,
  message: MenuMessage,
  model: Schema.Struct({ open: Schema.Boolean }),
  name: 'Menu',
  // In the order the arrows follow, and never empty, so there is always a first item to focus.
  props: Schema.Struct({ items: Schema.NonEmptyArray(Schema.String) }),
}).make({
  init: () => ({ open: false }),

  /*
   * STEP 4. `parts`: what the caller gets. `open` is a plain value. Each of the others takes an
   * element of the caller's and adds what makes it a trigger, a popup or an item.
   *
   * ⚛️ `asChild`, or `{...getItemProps()}`, with nothing to spread.
   * 🔬 `ui/View.ts › makePart`: the part's attributes are written over the caller's, and where both
   *    listen for one event both handlers run.
   * ⚠️ Nothing says that the caller's lost: `menu.trigger(h.button.id('mine'))` keeps the part's
   *    id. Chained after the part, `menu.trigger(h.button).id('mine')`, the caller's wins, and the
   *    menu loses its name, which it reads by that id. A `class` is never lost: both stay.
   * ⚠️ A part takes its own tag alone: `menu.trigger(h.a)` does not compile.
   */
  parts: (p, model) => {
    // Ids of this one `Menu`, so two on a page never share one: `ui/View.ts › idOf`.
    const popupId = p.id('popup')
    const triggerId = p.id('trigger')
    return {
      item: p.part('button', (b, item: string) =>
        b
          .ref(Item.at(item))
          .attrs({ role: 'menuitem', type: 'button' })
          .on('click', MenuMessage.ClickedItem({ item }))
          /*
           * On the item, as a key is heard where the focus is. `ListNavigation` is the library's
           * arithmetic: `isKey` knows the arrows up and down, Home and End, pressed alone.
           * A handler that returns `undefined` sends nothing, and the key stays the browser's, as
           * Tab does, or an arrow with Cmd.
           * 🧪 Delete `{ preventDefault: true }`: "stops the page from scrolling under an arrow"
           *    fails. The page shows nothing while it fits the window. In a window a little higher
           *    than the card, about 130 px, the first ArrowDown also scrolls the page.
           */
          .on(
            'keydown',
            (event) =>
              ListNavigation.isKey(event)
                ? MenuMessage.PressedKey({ item, key: event.key })
                : undefined,
            { preventDefault: true },
          ),
      ),
      open: model.open,
      /*
       * ⚛️ A portal, a `z-index`, and listeners for Escape and for a click outside.
       * 🔬 `ui/html/Html.ts › popover`: an `auto` popover is the browser's. It draws it above the
       *    page, closes it on Escape, on a click outside and when another one opens, and then
       *    reports a `toggle`.
       * 🧪 Write `'manual'` in place of `'auto'`: "lets the browser close the popup" fails. On the
       *    page neither Escape nor a click outside closes the menu: click the button.
       */
      popup: p.part('div', (b) =>
        b
          .id(popupId)
          .attrs({ 'aria-labelledby': triggerId, role: 'menu' })
          .popover('auto', model.open)
          .on('toggle', ({ open }) => MenuMessage.ToggledPopup({ open })),
      ),
      // No click handler: by `popovertarget` the browser itself opens and closes the popup.
      trigger: p.part('button', (b) =>
        b
          .id(triggerId)
          .ref(Trigger)
          .attrs({
            'aria-expanded': `${model.open}`,
            'aria-haspopup': 'menu',
            popovertarget: popupId,
            type: 'button',
          }),
      ),
    }
  },

  /*
   * STEP 5. `update`, where a focus is a Command.
   *
   * ⚛️ `ref.current?.focus()` in an effect that watches `open`.
   * 🔬 `ui/html/HtmlCommand.ts › focus` makes a value, as every Command is. Its work waits until the
   *    new view is on the page, `ui/internal/refs.ts › afterCommit`, and then looks for the ref.
   *    What it found goes to its second argument, which answers with an `effect/ui` message.
   *    `Component.noop` is none: it never reaches `update`.
   */
  update: {
    /*
     * The browser gives the focus back by itself, but only to what had it before the popup opened.
     * That is nothing after a save with the menu open, or after a click in Safari, whose engine
     * does not focus a clicked button. So a pick asks for it.
     * ⚠️ Escape does not ask, and in those two cases the focus is lost.
     * 🧪 Write `$` in place of `$.set({ open: false })`: "closes on a pick" fails. On the page the
     *    ask appears and the menu stays open. After the undo it is still open: press Escape.
     * 🧪 Delete `.run(…)`: "gives the focus back to the trigger after a pick" fails. In Chrome save
     *    the deletion with the menu open, pick an item and press Enter: nothing opens, as the
     *    button has no focus. From the next pick on the browser does it, and Enter opens the menu.
     */
    ClickedItem: ($, { item }) =>
      $.set({ open: false })
        .emit(MenuEvents.Picked({ item }))
        .run(HtmlCommand.focus(Trigger, () => Component.noop)),
    /*
     * `target` answers the next index, round both ends. The types ask for the two checks, and for a
     * key that `isKey` let through neither is ever `undefined`. `UndefinedOr` is `Option`'s `map`
     * and `match` for a value that may be `undefined`.
     * 🧪 Add `loop: 'none'` after `last: items.length - 1`: two rows of "moves the focus from …"
     *    fail, from "shorter" to "simpler" and from "simpler" to "shorter". On the page ArrowDown
     *    stays on the last item, and ArrowUp on the first.
     */
    PressedKey: ($, { item, key }) => {
      const { items } = $.props
      const at = ListNavigation.target(key, { at: items.indexOf(item), last: items.length - 1 })
      const next = UndefinedOr.map(at, (index) => items[index])
      return UndefinedOr.match(next, {
        onDefined: (found) => $.run(HtmlCommand.focus(Item.at(found), () => Component.noop)),
        onUndefined: () => $.model,
      })
    },
    /*
     * The popup has opened or closed already, and the Model follows.
     * ⚠️ A close asks for no focus, where the library's guide does, `Listbox.ts` in
     *    `repos/effect/ai-docs/src/90_ui/fixtures/kit/`: click another field while its popup is
     *    open, and the focus jumps from that field back to its button.
     * 🧪 Delete `.run(…)`: "puts the focus on the first item once the menu opens" fails. On the
     *    page the menu opens, the focus stays on the button, and the arrows move nothing.
     * 🧪 Write `$.model` in place of the last `$.set({ open })`: "follows the browser when it closes
     *    the popup" fails. On the page open the menu and press Escape: the popup goes, and the
     *    button still says ▴. After the undo the menu is open again: press Escape.
     */
    ToggledPopup: ($, { open }) =>
      open
        ? $.set({ open }).run(HtmlCommand.focus(Item.at($.props.items[0]), () => Component.noop))
        : $.set({ open }),
  },
})

// The `text` is the menu's item. The `hint` is only drawn, and `Menu` never hears of it.
const asks = [
  { hint: 'fewer terms', text: 'Explain it simpler' },
  { hint: 'from real code', text: 'Give an example' },
  { hint: 'two sentences', text: 'Make it shorter' },
] as const

export const ReplyCardModel = Schema.Struct({ asked: Schema.Option(Schema.String) })

export const ReplyCardMessage = UiSchema.TaggedEnum({ PickedAsk: { ask: Schema.String } })

export const ReplyCard = Html.component({
  message: ReplyCardMessage,
  model: ReplyCardModel,
  name: 'ReplyCard',
}).make({
  init: () => ({ asked: Option.none() }),

  update: { PickedAsk: ($, { ask }) => $.set({ asked: Option.some(ask) }) },

  /*
   * STEP 6. The caller draws: `view` gets the parts and returns markup, all of it `ReplyCard`'s.
   *
   * ⚛️ A render prop, `{(menu) => <div>…</div>}`.
   * 🔬 `ui/Component.ts › Headless`: this `view` is a piece of the caller's own.
   * ⚡ So it runs again with every run of `ReplyCard`'s view. Opening, closing and moving through
   *    the menu run `parts` and this `view`, and not `ReplyCard`'s. A key leaves the Model as it
   *    was, yet runs both twice: a Command draws its component again as it starts and as it ends,
   *    `ui/internal/commandRun.ts › redraw`, as a view may ask `h.isRunning`.
   * ⚠️ `items` and the drawing read one list. `menu.item(h.button, 'typo')`, which `items` does not
   *    hold, compiles, and the arrows stop in front of it.
   * ⚠️ Two menus side by side need a `key` each, as the third lesson's rows do.
   * `drawMenu` in `__tests__/reply-card.test.ts` is another caller: the same `Menu`, drawn as a
   * plain `nav` with other words on the button.
   *
   * In the devtools one pick is five rows, oldest first: `ClickedItem` of `Menu[]`, `PickedAsk` of
   * `ReplyCard`, `HtmlCommand.focus` started and ended, then `ToggledPopup` with 0 changes, the
   * browser reporting a close that the Model already knew.
   */
  view: (h, model) =>
    h.section.class('reply-card').children(
      h.p
        .class('reply-card__reply')
        .children('A Layer is a recipe: it says how a service is made.'),
      Menu(h, {
        /*
         * ⚠️ An `onEmit` with a tag missing does not compile, `ui/View.ts › EmitHandlers`. Left out
         *    whole it does, and the pick is lost.
         * 🧪 Delete this line: "shows the ask the user picks" fails. On the page the menu closes,
         *    the ask shown does not change, and the console has no error.
         */
        onEmit: { Picked: ({ item }) => ReplyCardMessage.PickedAsk({ ask: item }) },
        props: { items: Arr.map(asks, ({ text }) => text) },
        view: (menu) =>
          h.div
            .class('reply-card__menu')
            .children(
              menu
                .trigger(h.button)
                .children(
                  'Ask again ',
                  h.span.attr('aria-hidden', 'true').children(menu.open ? '▴' : '▾'),
                ),
              menu
                .popup(h.div)
                .children(
                  Arr.map(asks, ({ hint, text }) =>
                    menu.item(h.button.key(text), text).children(text, h.small.children(hint)),
                  ),
                ),
            ),
      }),
      Option.match(model.asked, {
        onNone: () => null,
        onSome: (ask) => h.p.class('reply-card__asked').children(`You asked: ${ask}`),
      }),
    ),
})

/*
 * Slots or headless? Slots when the component owns the frame, headless when the caller draws all of
 * it. An app takes the library's own menu, `ui/kit/Menu.ts`, headless too, in a later lesson: it
 * adds ArrowDown and ArrowUp on the closed button, typing to find an item, a Tab that closes,
 * submenus and placement.
 *
 * YOUR CHANGE. ArrowDown on the closed button opens the menu, for every caller of `Menu`: no line
 * of `ReplyCard` changes. It takes a new `effect/ui` message, its row in `update`, and a `keydown`
 * on the trigger.
 *
 * Paste these tests at the end of `describe('Menu')` in `__tests__/reply-card.test.ts`, see them
 * fail, and make them pass. The second fails too: `press` refuses a key that nothing listens for.
 *
 *   it.effect('opens by ArrowDown on the closed button', () =>
 *     Effect.gen(function* () {
 *       const play = yield* HtmlPlay.fromCase(ReplyCardCases.empty)
 *       yield* play.focus(trigger)
 *
 *       yield* play.press('ArrowDown')
 *
 *       yield* play
 *         .expect(HtmlLocator.role('button', { expanded: true, name: 'Ask again' }))
 *         .toExist()
 *       yield* play.expect(items.simpler).toBeFocused()
 *     }).pipe(Effect.provide(TestHost.layer())),
 *   )
 *
 *   it.effect('leaves ArrowUp on the closed button to the browser', () =>
 *     Effect.gen(function* () {
 *       const play = yield* HtmlPlay.fromCase(ReplyCardCases.empty)
 *       yield* play.focus(trigger)
 *
 *       yield* play.press('ArrowUp')
 *
 *       yield* play.expectIgnored()
 *     }).pipe(Effect.provide(TestHost.layer())),
 *   )
 *
 * Write the `effect/ui` message and its row together: with the first alone the compiler reports a
 * page of errors, and none names the missing row. The row opens the menu and focuses the first
 * item. On the page opening is enough, as the browser then reports its `toggle`. The test's host
 * reports one only for a click on the button. The tests can't see whether you kept the page from
 * scrolling.
 */
