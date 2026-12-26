import { Option, Schema } from 'effect'
import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

/*
 * Several parts, one unit: what do compound components become?
 *
 *   click on "Note" ─ClickedTrigger─▶ Section ─$.send─▶ SectionGroup ─▶ open: 'note'
 *                                                            │
 *   every Section below it, wherever it is drawn ◀──shares───┘
 *     its id is open  ─▶ its panel shows
 *     any other id    ─▶ its panel hides, so opening one closes the one before
 *
 *   React                                     here
 *   createContext and its Provider            SectionGroup, `shares`
 *   useContext in each part                   Section, `reads`
 *   the function the context hands down       $.send(SectionGroup, …), `receives`
 *   "must be used within <Accordion>",        a type, `Shared<'SectionGroup'>`, which
 *     thrown when it runs                       `make typecheck` refuses
 *
 * The page is a chat's details: a pinned message and a note, of which one at most is open.
 *
 * Read this file from STEP 1 to STEP 4: the group, a section, then two components that draw
 * sections and never mention which is open. Then `chat-details.css`, and make the change at the
 * end. The markers and `ui/` are explained at the top of the first two lessons.
 *
 * A save of this file reloads the page and keeps every Model, so an open section is open again:
 * `ui/html/internal/hotOn.ts › plain` swaps no component that shares or reads. The browser's own
 * reload starts with both closed and the note as `init` has it.
 *
 * Run it from the repository's root:
 *   bun --bun vitest run --project unit apps/ui-learning/l07-compound
 *   make ui-learning-dev, then open `/l07-compound` at the URL it prints; `/__workbench/` lists the
 *   cases
 */

// Which section is open, by its id.
export const SectionGroupModel = Schema.Struct({ open: Schema.Option(Schema.String) })

export const SectionGroupMessage = UiSchema.TaggedEnum({ ToggledSection: { id: Schema.String } })

/*
 * STEP 1. The group, the root of the unit: it holds which section is open, and shares it.
 *
 * ⚛️ `createContext`, and a `Provider` that keeps `open` in a `useState`.
 * 🔬 `ui/internal/sharedRun.ts › refresh`: after each update of the group it computes `value` again,
 *    and only if that differs it marks the components that read it.
 * ⚡ So share little: whatever changes in `value` draws every reader again.
 * ⚠️ Only a headless component can share. This one hands its caller no parts either, so `parts` is
 *    left out.
 * ⚠️ The group owns `open`, so its caller can neither start with a section open nor learn which one
 *    is. The library's `Accordion` takes it as a prop and reports each change by an event.
 */
export const SectionGroup = Html.component({
  message: SectionGroupMessage,
  model: SectionGroupModel,
  name: 'SectionGroup',
  shares: {
    // What a component below may send. A tag that is not listed does not compile in `$.send`.
    receives: ['ToggledSection'],
    value: ({ model }) => ({ open: model.open }),
  },
}).make({
  init: () => ({ open: Option.none() }),

  update: {
    /*
     * The rule of the unit, in one place: one section at most. `Option.contains` asks whether the
     * open one is this one.
     * 🧪 Write `$.set({ open: Option.some(id) })`: "closes the section that is open" fails. On the
     *    page a section opens and closes the other, but a second click no longer closes it.
     */
    ToggledSection: ($, { id }) =>
      $.set({ open: Option.contains($.model.open, id) ? Option.none() : Option.some(id) }),
  },
})

export const SectionMessage = UiSchema.TaggedEnum({ ClickedTrigger: {} })

/*
 * STEP 2. A section: headless, as the sixth lesson's `Menu`, and it reads the group above it.
 * The fifth lesson's `CollapsiblePanel` keeps an `isOpen` of its own, so two of them never close
 * each other. It was the whole frame, and `panel` here is only the part that opens.
 *
 * ⚛️ `useContext(AccordionContext)`, and the `if (context === null) throw …` that goes with it.
 * 🔬 `ui/internal/sharedRun.ts › nearest`: `reads` names a component, and the runtime finds the
 *    closest one above, however many elements and components stand between.
 * ⚠️ Read the value where you use it, as `parts` does. A copy in the Model would go stale.
 */
export const Section = Html.component({
  message: SectionMessage,
  // Empty: a section remembers nothing of its own.
  model: Schema.Struct({}),
  name: 'Section',
  /*
   * ⚠️ Nothing checks that two sections of a group have two ids.
   * 🧪 Give the note, in STEP 3, the id `'pinned'`: "closes the first section once the user opens
   *    one that another component drew" fails. On the page each click opens or closes both.
   */
  props: Schema.Struct({ id: Schema.String }),
  reads: { group: SectionGroup },
}).make({
  init: () => ({}),

  parts: (p) => {
    const isOpen = Option.contains(p.reads.group.open, p.props.id)
    const triggerId = p.id('trigger')
    return {
      /*
       * A `region` with a name is a place a screen reader can jump to. A closed panel is still
       * drawn, and `hidden` takes it off the page and out of Tab's way.
       * 🧪 Delete `hidden`: "hides its panel while the group says another is open" fails, and so
       *    does "closes the first section once the user opens one that another component drew". On the
       *    page both panels always show, and only the titles change.
       */
      panel: p.part('div', (b) =>
        b.attrs({
          'aria-labelledby': triggerId,
          hidden: isOpen ? undefined : '',
          role: 'region',
        }),
      ),
      trigger: p.part('button', (b) =>
        b
          .id(triggerId)
          .attrs({ 'aria-expanded': `${isOpen}`, type: 'button' })
          .on('click', SectionMessage.ClickedTrigger()),
      ),
    }
  },

  update: {
    /*
     * A section does not decide. It tells the group what the user clicked, and the group's `update`
     * answers for all of them.
     *
     * ⚛️ `context.toggle(id)`, a function the provider made. Here `effect/ui`'s message goes up, as
     *    an event does by `$.emit`, but to the group above, past every component between.
     * 🔬 `ui/Component.ts › Shared`: a `reads`, or a `$.send`, puts the need for a group in the
     *    component's type, as the second lesson's Command does for its service.
     * ⚠️ The type knows the group by its `name` alone. Another component named `'SectionGroup'`
     *    compiles above a section, and the section stays blank. The console says "a different
     *    component with the same name is above it".
     * 🧪 Write `$.model` in place of `$.send(…)`: "asks the group to toggle it once the user clicks
     *    its trigger" fails, and so do the four tests of `ChatDetails`. On the page a click
     *    changes nothing.
     */
    ClickedTrigger: ($) =>
      $.send(SectionGroup, SectionGroupMessage.ToggledSection({ id: $.props.id })),
  },
})

export const ChatNoteModel = Schema.Struct({ text: Schema.String })

export const ChatNoteMessage = UiSchema.TaggedEnum({ UpdatedText: { text: Schema.String } })

/*
 * STEP 3. A component with a state of its own draws one section. No prop tells it whether that
 * section is open, and it hands nothing on.
 *
 * ⚛️ An `<Accordion.Item>` inside a component of yours.
 * ⚠️ It compiles here, with no group in sight: its type carries the need to whoever draws it.
 */
export const ChatNote = Html.component({
  message: ChatNoteMessage,
  model: ChatNoteModel,
  name: 'ChatNote',
}).make({
  init: () => ({ text: 'Read about Layers next.' }),

  update: { UpdatedText: ($, { text }) => $.evolve({ text }) },

  view: (h, model) =>
    Section(h, {
      props: { id: 'note' },
      view: (section) =>
        h.div.children(
          h.h3.children(section.trigger(h.button).children('Note')),
          section.panel(h.div).children(
            h.textarea
              .attr('aria-label', 'Your note')
              .value(model.text)
              .on('input', ({ value }) => ChatNoteMessage.UpdatedText({ text: value })),
          ),
        ),
    }),
})

/*
 * STEP 4. The unit put together: whatever is drawn in the group's `view` has the group above it.
 *
 * ⚛️ `<Accordion>…</Accordion>`.
 * 🔬 `ui/Component.ts › Headless`: a call of the group takes the need for it off what its `view`
 *    draws. So `ChatDetails` needs nothing, and `main.ts` can mount it.
 * 🧪 Draw the note beside the group, `h.div.children(ChatNote(h, {}), SectionGroup(h, {…}))`: the
 *    four tests of `ChatDetails` fail, and `make typecheck` stops at them and at `main.ts`, far
 *    from here, with `Shared<"SectionGroup">` missing. On the page the note is gone, and in the
 *    console its section "reads the shared state of SectionGroup, and no SectionGroup is above it".
 * ⚡ A click on a trigger runs the group's `view` and every section below it, `parts` and `view`,
 *    and neither `ChatDetails`' view nor `ChatNote`'s. A key typed in the note runs `ChatNote`'s
 *    view and its section, and not the group's. So what is slow to draw goes in a component of its
 *    own in the panel, `section.panel(h.div).children(SlowList(h, {}))`: a click skips its view.
 *    Written straight in the panel, as the note's box is, it is drawn again by each click.
 * ⚠️ No test sees the CSS: without `.class('chat-details')` they all pass, and on the page the
 *    frame is gone and the titles are the browser's own buttons.
 *
 * In the devtools one click is two rows: `ClickedTrigger` of `Section[]`, then `ToggledSection` of
 * `SectionGroup[]`, which names the section it was sent from.
 */
export const ChatDetails = Html.component({
  // `Schema.Never` has no value: nothing can happen to this component, and `update` never runs.
  message: Schema.Never,
  model: Schema.Struct({}),
  name: 'ChatDetails',
}).make({
  init: () => ({}),

  update: ($) => $.model,

  view: (h) =>
    SectionGroup(h, {
      view: () =>
        h.div.class('chat-details').children(
          // ⚠️ A second `Section` beside this one needs a `key`, or the whole group fails to draw.
          Section(h, {
            props: { id: 'pinned' },
            view: (section) =>
              h.div.children(
                h.h3.children(section.trigger(h.button).children('Pinned message')),
                section.panel(h.div).children('A Layer is a recipe for a service.'),
              ),
          }),
          ChatNote(h, {}),
        ),
    }),
})

/*
 * Shared state, or a part that takes a value? The sixth lesson's `menu.item(h.button, text)` is the
 * other form of a compound component: one component, and a part you call once for each item.
 *
 *   a part with a value   one view draws every item, and the component gets their list in its
 *                         props, so the arrows know the order. The library's `Tabs` is of this
 *                         kind, `tabs.tab({ element, value })`: `ui/kit/Tabs.ts`
 *   shared state          an item is drawn by another component, or has a state of its own: this
 *                         one. The library's `Accordion` and `AccordionItem`: `ui/kit/Accordion.ts`
 *
 * An app takes the library's `Accordion`: it adds several sections open at once, `disabled`,
 * `aria-controls` and a height to animate. Its item is one headless component built over another,
 * `Collapsible`, by `p.child`: `repos/effect/ai-docs/src/90_ui/03_headless/`, the second file.
 *
 * YOUR CHANGE. A "Close" button that closes whichever section is open, and is disabled while none
 * is. It is a new part of the unit: a component of its own, `CloseButton`, that reads the group and
 * sends to it. No line of `SectionGroup` or `Section` changes. Draw it in `ChatDetails`, in the
 * group and outside the sections.
 *
 * Paste this test at the end of `describe('ChatDetails')` in `__tests__/chat-details.test.ts`, see
 * its two rows fail, and make them pass:
 *
 *   it.effect.each([
 *     { ...pinned, name: 'the pinned message' },
 *     { ...note, name: 'the note' },
 *   ])('closes $name once the user clicks Close', ({ panel, trigger }) =>
 *     Effect.gen(function* () {
 *       const close = HtmlLocator.role('button', { name: 'Close' })
 *       const play = yield* HtmlPlay.fromCase(ChatDetailsCases.closed)
 *       yield* play.click(trigger)
 *
 *       yield* play.click(close)
 *
 *       yield* play.expect(panel).toBeAbsent()
 *       yield* play.expect(close).toBeDisabled()
 *       yield* play.expect(close).toHaveAttribute('type', 'button')
 *     }).pipe(Effect.provide(TestHost.layer())),
 *   )
 *
 * In `update` the group's value is `$.reads.group`, and in `view` it is `h.reads.group`. A view
 * returns one element and never `null`, so the button stays and `.disabled(…)` says when. By the
 * keyboard, a press on it takes its focus away, and Tab goes on from where it stood. The test can't
 * see a button drawn beside a section's heading. The browser gives it its own look, out at the
 * edge: give it a class and a rule.
 */
