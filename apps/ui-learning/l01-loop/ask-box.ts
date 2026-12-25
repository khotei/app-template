import { pipe, Schema, String as Str } from 'effect'
import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

/*
 * The loop: how does a click become a new screen without hooks?
 *
 *   type / Enter ─event─▶ handler ─message─▶ update ─new Model─▶ view ─diff─▶ DOM
 *                                              └─same Model─▶ nothing runs
 *
 * Read from STEP 1 to STEP 5. The markers:
 * ⚛️ the React habit it replaces · 🔬 how it works inside, with the source line to open ·
 * ⚠️ a trap · 🧪 a change to try, and the test that then fails · ⚡ what keeps it fast.
 * `ui/` stands for `repos/effect/packages/effect/src/ui/`.
 *
 * Run it from the repository's root:
 *   bun --bun vitest run --project unit apps/ui-learning/l01-loop
 *   make ui-learning-dev, then open `/l01-loop` at the URL it prints; `/__workbench/` lists the
 *   cases
 */

/*
 * STEP 1. The Model: everything the box remembers, in one immutable value.
 *
 * ⚛️ Two `useState` calls, `text` and `asked`, become two fields of one struct.
 * 🔬 It is a Schema and not a type because the runtime also writes it down: before a hot reload
 *    that reloads the page it encodes the Model, `ui/internal/stateRestore.ts:195`, and decodes it
 *    after, `ui/internal/stateRestore.ts:370`.
 * ⚠️ So no function, DOM node or class instance without a Schema goes in it.
 */
export const AskBoxModel = Schema.Struct({
  asked: Schema.NullOr(Schema.String),
  text: Schema.String,
})

/*
 * STEP 2. The messages: every fact that can happen to the box, named in the past tense. They are
 * `effect/ui`'s messages to `update`, not what a user says in a chat.
 *
 * ⚛️ The actions of a `useReducer`. There is no `setText`: a message says what the user did, and
 *    `update` decides what that means.
 * 🔬 `AskBoxMessage.UpdatedText({ text })` is a plain object, `{ text, _tag: 'UpdatedText' }`:
 *    `ui/UiSchema.ts:220`.
 * ⚠️ That constructor checks nothing at run time; the types do. Data from outside is decoded first.
 */
export const AskBoxMessage = UiSchema.TaggedEnum({
  SubmittedAsk: {},
  UpdatedText: { text: Schema.String },
})

const textId = 'ask-box-text'

const isBlank = (text: string) => pipe(text, Str.trim, Str.isEmpty)

/*
 * STEP 3. The component: a name, the two Schemas, and three pure functions, `init`, `update` and
 * `view`.
 *
 * ⚛️ A function component runs its whole body on every render, so React needs hooks to remember.
 *    Here the runtime holds the Model and hands it in, so there is nothing to remember, no rules
 *    of hooks and no stale closure.
 */
export const AskBox = Html.component({
  message: AskBoxMessage,
  model: AskBoxModel,
  name: 'AskBox',
}).make({
  /*
   * ⚛️ The first values of `useState`.
   * 🔬 It runs once per mounted box, before the first view: `ui/internal/kernel.ts:1097`.
   * ⚠️ A save keeps the Model of a page already open: the devtools swap the component in place and
   *    only run its view again, `ui/html/internal/hotOn.ts:393`. A new `init` shows after a reload
   *    in the browser.
   * 🧪 Start with `asked: 'Hello'`: "keeps what the user types" fails. Reload the page to see
   *    "You asked: Hello"; after the undo, reload it again.
   */
  init: () => ({ asked: null, text: '' }),

  /*
   * STEP 4. `update`: the Model before + one message = the Model after. No DOM, no fetch, no clock.
   *
   * ⚛️ The nearest React relative is a `useReducer` reducer; here every component has one.
   * 🔬 The message's `_tag` picks the row of this table: `ui/Component.ts:1286`. TypeScript asks
   *    for a row per message, so a new message without one does not compile.
   * 🔬 The runtime compares the two Models with `!==`, and only a new one marks the view to run
   *    again: `ui/internal/kernel.ts:851`.
   * ⚠️ So a Model changed in place is still the same object, and the screen stays as it was.
   */
  update: {
    /*
     * ⚡ A blank ask returns the same Model, so no view runs.
     * ⚠️ `set` takes a whole Model and does not merge; `evolve` below takes only what changes.
     * 🧪 Return `{ ...$.model }` for a blank ask: "hands back the same Model for a blank ask"
     *    fails. The fields are equal, the object is not.
     * 🧪 Write `$.evolve({ asked: $.model.text })` in place of `set`: "moves the text into the ask
     *    and empties the box" fails.
     */
    SubmittedAsk: ($) =>
      isBlank($.model.text) ? $.model : $.set({ asked: $.model.text, text: '' }),
    /*
     * 🔬 `evolve` copies the Model only when a field really differs: `ui/UiStruct.ts:68`.
     * 🧪 Return `$.model`: "keeps what the user types" fails, and the box refuses every letter.
     */
    UpdatedText: ($, { text }) => $.evolve({ text }),
  },

  /*
   * STEP 5. `view`: the Model in, a description of the screen out. It changes nothing itself.
   *
   * ⚛️ JSX becomes calls: `h.form` for `<form>`, `.children(…)` for what sits between the tags.
   * 🔬 The runtime pairs this tree with the last one and writes only what differs: a text in
   *    `ui/internal/kernel.ts:2037`, an attribute in `ui/internal/kernel.ts:1976`.
   * ⚡ The view waits for a microtask, and messages sent before it share one run:
   *    `ui/internal/kernel.ts:912`, `ui/internal/executor.ts:23`.
   */
  view: (h, model) =>
    h.section.class('ask-box').children(
      /*
       * ⚛️ No `event.preventDefault()`: a form with a `submit` handler never reloads the page,
       *    `ui/html/internal/dom.ts:811`.
       * 🔬 A handler is a message, or a function that returns one: `ui/internal/kernel.ts:500`.
       *    It does no work, it only says what happened.
       * 🧪 Remove `.on('submit', …)`: "shows the ask once the user clicks Ask" fails, alone. The
       *    other tests send messages to `update` and never see the view.
       */
      h.form.on('submit', AskBoxMessage.SubmittedAsk()).children(
        h.label.attr('for', textId).children('Message'),
        /*
         * ⚛️ A controlled input: `value` with `onChange`. The event here is the DOM's own `input`,
         *    and the handler gets plain data, never the event object.
         * 🔬 After each `input` event the box is set back to what the Model says, on the next
         *    frame: `ui/html/internal/dom.ts:814`.
         * ⚠️ Without `.value(…)` the box would keep its text after an ask, and no test here sees it.
         */
        h.input
          .attr('id', textId)
          .value(model.text)
          .on('input', ({ value }) => AskBoxMessage.UpdatedText({ text: value })),
        /*
         * State reaches the CSS as an attribute, `[data-blank]` in `ask-box.css`.
         * 🔬 `undefined` leaves the attribute out: `ui/View.ts:1557`.
         */
        h.button.attr('data-blank', isBlank(model.text) ? '' : undefined).children('Ask'),
      ),
      // ⚛️ As in JSX, `null` renders nothing: `ui/View.ts:562`.
      model.asked === null
        ? null
        : h.p.class('ask-box__asked').children(`You asked: ${model.asked}`),
    ),
})
