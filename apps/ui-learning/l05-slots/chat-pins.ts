import { Array as Arr, Schema } from 'effect'
import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

/*
 * Holes: how does a component own the frame, and its caller the content?
 *
 *   ChatPins ──slots: { title, body }──▶ CollapsiblePanel ──h.slots.title, h.slots.body──▶ DOM
 *
 *   click Unpin, in the body ──ClickedUnpin──▶ ChatPins, its view alone runs
 *   click Hide, on the frame ──ClickedToggle─▶ CollapsiblePanel, its view alone runs
 *
 * A slot: a hole the caller fills. Which of three to take:
 *   a function of `h`       the piece has no state: the fourth lesson
 *   a component with slots  it owns the frame and a state, and the caller fills the holes: this one
 *   a headless component    it owns behaviour, and the caller draws all the markup: a later lesson.
 *                           The library's own `Collapsible`, `ui/kit/Collapsible.ts`, is of this
 *                           kind. It also sets the ids, and gives the CSS a height to animate.
 *
 * Read this file from STEP 1 to STEP 5: the panel, which knows nothing of chats, then its caller.
 * Then `chat-pins.css`, and make the change at the end. The markers and `ui/` are explained at the
 * top of the first two lessons.
 *
 * After you save a 🧪, reload the browser: the panel opens and both messages are back. The save
 * alone reloads the page too, and keeps what both components had:
 * `ui/html/internal/hotOn.ts › plain` swaps no component with slots, and `› reuses` no caller that
 * fills them.
 *
 * Run it from the repository's root:
 *   bun --bun vitest run --project unit apps/ui-learning/l05-slots
 *   make ui-learning-dev, then open `/l05-slots` at the URL it prints; `/__workbench/` lists the
 *   cases
 */

// The panel's own state. Without it the panel would be a function of `h`, and need no slots.
export const CollapsiblePanelModel = Schema.Struct({ isOpen: Schema.Boolean })

export const CollapsiblePanelMessage = UiSchema.TaggedEnum({ ClickedToggle: {} })

/*
 * STEP 1. The panel declares its slots, by name.
 *
 * ⚛️ `children`, and a `title` prop that takes an element.
 * 🔬 `ui/Component.ts › SlotOptions` types what a caller may pass: these names and no other.
 * ⚠️ Markup does not go in `props`: props are a Schema, and markup is no data.
 * ⚠️ A slot name the panel lacks does not compile. One left out compiles, and shows nothing. Write
 *    `satisfies Record<Component.Slots<typeof CollapsiblePanel>, unknown>` after the call's
 *    `slots: {…}`, import `type Component` from `effect/ui`, and the compiler asks for each.
 */
export const CollapsiblePanel = Html.component({
  message: CollapsiblePanelMessage,
  model: CollapsiblePanelModel,
  name: 'CollapsiblePanel',
  slots: ['title', 'body'],
}).make({
  init: () => ({ isOpen: true }),

  update: {
    /*
     * 🧪 Return `$.model`: "takes the body off the page once the user clicks Hide, and keeps the
     *    title" fails, and so does "puts the body back once the user clicks Show". On the page
     *    "Hide" changes nothing.
     */
    ClickedToggle: ($) => $.evolve({ isOpen: (isOpen) => !isOpen }),
  },

  /*
   * STEP 2. The panel places them: `h.slots.title` stands where the caller's title goes.
   *
   * ⚛️ `{title}` and `{open && children}`.
   * 🔬 `ui/View.ts › Outlet`: what `h.slots.body` is, a name and no content.
   * ⚠️ So a slot is closed both ways. The panel can't read what fills it, nor whether anything
   *    does, and the content can't read `isOpen`: there is no `children={(isOpen) => …}` here.
   *    Markup that needs the panel's state asks for a headless component.
   * ⚠️ Placing one twice compiles, then fails in development with `places its slot body twice`:
   *    `ui/internal/paths.ts › place`.
   */
  view: (h, model) => {
    const toggle = h.button
      .class('collapsible-panel__toggle')
      // Without it a screen reader hears "Hide", and not that something is open.
      .attr('aria-expanded', model.isOpen ? 'true' : 'false')
      .on('click', CollapsiblePanelMessage.ClickedToggle())
      .children(model.isOpen ? 'Hide' : 'Show')

    return h.section.class('collapsible-panel').children(
      h.header
        .class('collapsible-panel__header')
        .children(h.h2.class('collapsible-panel__title').children(h.slots.title), toggle),
      /*
       * 🧪 Place the body always, without `model.isOpen ?` and `: null`: "takes the body off the
       *    page once the user clicks Hide, and keeps the title" fails. On the page, after "Hide"
       *    the button says "Show" and the list stays.
       */
      model.isOpen ? h.div.class('collapsible-panel__body').children(h.slots.body) : null,
    )
  },
})

const PinnedMessage = Schema.Struct({ id: Schema.String, text: Schema.String })

/*
 * STEP 3. The caller's Model: the pinned messages, which users wrote in a chat.
 *
 * ⚛️ State lifted to the parent, as in the third lesson.
 * ⚠️ That is why they survive a closed panel. What the body's own elements and child components
 *    remember does not: they start over when the panel opens, as with `{open && children}`.
 */
export const ChatPinsModel = Schema.Struct({ pinned: Schema.Array(PinnedMessage) })

export const ChatPinsMessage = UiSchema.TaggedEnum({ ClickedUnpin: { id: Schema.String } })

export const ChatPins = Html.component({
  message: ChatPinsMessage,
  model: ChatPinsModel,
  name: 'ChatPins',
}).make({
  init: () => ({
    pinned: [
      { id: 'm1', text: 'Slots are holes' },
      { id: 'm2', text: 'Props are data' },
    ],
  }),

  update: {
    // A click inside the panel's body arrives here, and the panel never hears of it.
    ClickedUnpin: ($, { id }) =>
      $.set({ pinned: Arr.filter($.model.pinned, (message) => message.id !== id) }),
  },

  /*
   * STEP 4. The caller fills the slots, each with markup or a text of its own.
   *
   * ⚛️ `<CollapsiblePanel title={…}>…</CollapsiblePanel>`.
   * 🔬 `ui/internal/kernel.ts › createOutlet` makes the content where the panel placed the slot, in
   *    the name of the caller: `declarer` there.
   * ⚠️ So the content is written with this view's `h`, and its clicks send a `ChatPinsMessage`,
   *    never a `CollapsiblePanelMessage`.
   *
   * In the devtools a click on "Unpin" is a row `ClickedUnpin` of `ChatPins`, though the button
   * sits inside the panel. A click on "Hide" is a row `ClickedToggle` of `CollapsiblePanel[]`, with
   * `isOpen` before and after.
   */
  view: (h, model) => {
    const list = h.ul.class('chat-pins').children(
      /*
       * ⚠️ A row that is an element, and no component as in the third lesson, needs no `key` to
       *    run: without one, rows are paired by their place, and no error or test tells you.
       *    `ui/internal/kernel.ts › patchList`.
       */
      Arr.map(model.pinned, (message) =>
        h.li.key(message.id).children(
          message.text,
          h.button
            .attr('aria-label', `Unpin: ${message.text}`)
            /*
             * 🧪 Delete this `.on(…)`: "unpins the message whose button the user clicks inside the
             *    panel" fails. On the page "Unpin" changes nothing.
             */
            .on('click', ChatPinsMessage.ClickedUnpin({ id: message.id }))
            .children('Unpin'),
        ),
      ),
    )

    return CollapsiblePanel(h, {
      slots: {
        /*
         * 🧪 Put a box beside the list, `body: [list, h.input]`: no test fails. On the page type
         *    "draft", then unpin a message: the text stays. Hide, then show: the text is gone, and
         *    the messages are as you left them.
         */
        body: list,
        /*
         * 🧪 Delete this line: "unpins the message whose button the user clicks inside the panel"
         *    fails. On the page the header holds only "Hide", with no error in the console.
         */
        title: `Pinned messages (${model.pinned.length})`,
      },
    })
    /*
     * STEP 5. Who runs again?
     *
     * ⚛️ `memo` on the panel, which new `children` break on every render.
     * 🔬 `ui/internal/kernel.ts › patchChild`: with equal props it skips the panel's view, and
     *    patches what each slot shows by `refresh`.
     * ⚡ So a click in a slot runs the caller's view and not the panel's, and the toggle runs the
     *    panel's alone.
     * 🧪 Put a line first in each view, `console.log('panel view')` and `console.log('caller
     *    view')`: no test fails. In the browser's console a click on "Unpin" prints only
     *    `caller view`, and one on "Hide" only `panel view`.
     */
  },
})

/*
 * YOUR CHANGE. An "Unpin all" button in the header, usable while the panel is closed. Give the
 * panel a third slot, `actions`, and fill it from `ChatPins`.
 *
 * Paste this test at the end of `describe('ChatPins')` in `__tests__/chat-pins.test.ts`, see it
 * fail, and make it pass:
 *
 *   it.effect('unpins every message from the header, the panel closed', () =>
 *     Effect.gen(function* () {
 *       const header = Locator.className('collapsible-panel__header')
 *       const unpinAll = HtmlLocator.role('button', { name: 'Unpin all' }).pipe(
 *         Locator.inside(header),
 *       )
 *       const play = yield* HtmlPlay.fromCase(ChatPinsCases.two)
 *       yield* play.expect(unpinAll).toExist()
 *       yield* play.click(HtmlLocator.role('button', { name: 'Hide' }))
 *
 *       yield* play.click(unpinAll)
 *
 *       assert.deepStrictEqual(play.root.model(), { pinned: [] })
 *       yield* play.expect(HtmlLocator.role('heading')).toHaveText('Pinned messages (0)')
 *     }).pipe(Effect.provide(TestHost.layer())),
 *   )
 *
 * It is five short edits, two in the panel and three in the caller. The last line refuses a button
 * put inside the `title` slot, as its text joins the heading's. The browser draws the button in its
 * own style. Its look is the caller's: give it a class there, and a rule at the end of the CSS.
 */
