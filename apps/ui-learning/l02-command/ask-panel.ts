import {
  Array as Arr,
  Data,
  Effect,
  Layer,
  Match,
  Number as Num,
  Option,
  pipe,
  Schema,
  String as Str,
} from 'effect'
import { Command, Component, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

/*
 * Work that ends: where does the `await` go?
 *
 *   submit ─message─▶ update ─┬─ new Model: Waiting ──▶ view
 *                             └─ SendAsk, a value ──▶ runtime runs it ─message─▶ update
 *
 *   type 'H'    ─▶ SuggestAsk 1.3 s ──✂ interrupted by the next one ('switch')
 *   type 'What' ─▶ SuggestAsk 0.7 s ──────▶ CompletedSuggestAsk
 *
 * Read from STEP 1 to STEP 6, then make the change at the end. The markers:
 * ⚛️ the React habit it replaces · 🔬 how it works inside, as the file to open and the name to find
 * in it · ⚠️ a trap · 🧪 a change to try, and the test that then fails · ⚡ what keeps it fast.
 * `ui/` stands for `repos/effect/packages/effect/src/ui/`.
 *
 * Run it from the repository's root:
 *   bun --bun vitest run --project unit apps/ui-learning/l02-command
 *   make ui-learning-dev, then open `/l02-command` at the URL it prints; `/__workbench/` lists the
 *   cases
 */

/*
 * STEP 1. The Model: where the ask is, as one value that is exactly one of four.
 *
 * ⚛️ `isLoading`, `error` and `data`, three `useState` calls that can contradict each other. Here
 *    a reply that is also loading cannot be written down.
 * 🔬 `ui/UiSchema.ts › TaggedEnum`: one Schema for the union, and a constructor per case.
 * ⚠️ `h.isRunning(SendAsk)` knows that an ask is running too, but only the view can ask it:
 *    `ui/View.ts › isRunning`. `update` has to refuse a second ask, so the Model says it.
 *
 * `Failed` also stands for an ask that a save of this file cut. The save reloads the page and
 * brings the Model back, but not the running Command, so `Waiting` would wait for good. `restore`,
 * in STEP 5, turns it into `Failed` on the way.
 */
export const AskStatus = UiSchema.TaggedEnum({
  Failed: { ask: Schema.String },
  Idle: {},
  Replied: { ask: Schema.String, reply: Schema.String },
  Waiting: { ask: Schema.String },
})
export type AskStatus = typeof AskStatus.Type

export const AskPanelModel = Schema.Struct({
  status: AskStatus,
  /*
   * `Schema.Option` is a value or its absence as one type: `Option.some('…')` or `Option.none()`.
   * It is read by `Option.match`, so the empty side cannot be forgotten.
   */
  suggestion: Schema.Option(Schema.String),
  text: Schema.String,
})

/*
 * STEP 2. The messages. Two come from the user, three from work that ended. They are `effect/ui`'s
 * messages to `update`, not what a user says in a chat.
 *
 * ⚛️ The lines after `await` in a handler, and its `catch`. Each way the work can end is a message
 *    of its own, and `update` decides what it means.
 * ⚠️ A result is a fact, `SucceededSendAsk`, never an order such as `ShowReply`. It carries the ask
 *    it answers, so `update` need not look for it in the Model.
 */
export const AskPanelMessage = UiSchema.TaggedEnum({
  CompletedSuggestAsk: { suggestion: Schema.Option(Schema.String) },
  FailedSendAsk: { ask: Schema.String },
  SubmittedAsk: {},
  SucceededSendAsk: { ask: Schema.String, reply: Schema.String },
  UpdatedText: { text: Schema.String },
})

const textId = 'ask-panel-text'

const isBlank = (text: string) => pipe(text, Str.trim, Str.isEmpty)

// A row per status and no default, so a fifth status does not compile until it has its row here.
const isWaiting = (status: AskStatus) =>
  Match.valueTags(status, {
    Failed: () => false,
    Idle: () => false,
    Replied: () => false,
    Waiting: () => true,
  })

/*
 * STEP 3. `SendAsk`, a Command: the work that `update` may ask for, and here is the `await`.
 *
 * ⚛️ An `async` submit handler. `function*` with `yield*` plays the part of `async` with `await`;
 *    `yield*` on an error stops there, as `throw` would, and puts it in the second type, below. The
 *    assistant is made up: 2 seconds, and an ask that holds "fail" gets no reply.
 *
 * An `Effect<string, AskFailedError>` describes work that has not started, where a Promise is
 * already running. Its second type says how the work can fail.
 */
class AskFailedError extends Data.TaggedError('AskFailedError') {}

const askAssistant = Effect.fnUntraced(function* (
  ask: string,
): Effect.fn.Return<string, AskFailedError> {
  yield* Effect.sleep('2 seconds')
  if (pipe(ask, Str.includes('fail'))) return yield* new AskFailedError()
  return `A reply to "${ask}"`
})

/*
 * `Command.Service<SendAsk>()(…)`: the first call gives the class its own type, which TypeScript
 * cannot infer; the second takes its key and options. `this.toLayer` attaches the work. `success`
 * is what the finished work hands to `update`, so it holds the message of a failed ask too.
 *
 * `SendAsk` is a name for work, and a `Layer` is the recipe that does it. The page gets the real
 * recipe, a test gives its own.
 *
 * 🔬 `ui/Command.ts › Service`: `SendAsk.make({ ask })` runs nothing. It builds a value with the
 *    name, the args and the work to look up, and the runtime runs it once `update` has returned.
 * ⚠️ The library's guide settles a failure by `Effect.match`. `catchTag` names the one it settles,
 *    so an error added later does not compile here; `match` would turn it into `FailedSendAsk`
 *    unseen.
 * ⚠️ The compiler stops only a typed failure. A `throw` in the body takes the whole panel off the
 *    page, where a rejected React handler leaves it. A later lesson's `fallback` is the answer.
 */
export class SendAsk extends Command.Service<SendAsk>()(
  '@app-template/apps/ui-learning/l02-command/SendAsk',
  { args: { ask: Schema.String }, success: AskPanelMessage },
) {
  static readonly layer = this.toLayer(({ ask }) =>
    askAssistant(ask).pipe(
      Effect.map((reply) => AskPanelMessage.SucceededSendAsk({ ask, reply })),
      Effect.catchTag('AskFailedError', () =>
        Effect.succeed(AskPanelMessage.FailedSendAsk({ ask })),
      ),
    ),
  )
}

const madeUpAsks = ['How does a Layer work?', 'What is a Command?', 'What is a Model?']

/*
 * STEP 4. `SuggestAsk`, a Command that a newer one replaces: the answer for "What" must not land
 * after the answer for "What is a M".
 *
 * ⚛️ The `ignore` flag that an effect's cleanup sets. `mode: 'switch'` stops the earlier run
 *    itself, not only its answer.
 * 🔬 `ui/Command.ts › Mode` names the three modes. `ui/internal/commandRun.ts › issue` stops the
 *    earlier runs of this Command, then starts the new one.
 * ⚠️ With no `mode` a Command is `concurrent`: every run goes on, and every run delivers.
 * ⚠️ These suggestions are made up in the page, to show a race. From a server they are a query with
 *    a `debounce`, never a Command: what is fetched does not go in the Model,
 *    `repos/effect/ai-docs/src/90_ui/04_data/LLMS.md`.
 * ⚡ A run that is cut delivers no message, so `update` never sees a suggestion that is out of date.
 * 🧪 Delete `mode: 'switch'`: "keeps the suggestion for the newest text, whichever ends last"
 *    fails. On the page type "Hello", each key less than 200 ms after the last: "How does
 *    a Layer work?", the answer for "H", shows under it. With `switch`, "Hello" ends with no suggestion.
 */
export class SuggestAsk extends Command.Service<SuggestAsk>()(
  '@app-template/apps/ui-learning/l02-command/SuggestAsk',
  { args: { text: Schema.String }, mode: 'switch', success: AskPanelMessage },
) {
  // A shorter text takes longer, so without `switch` an old answer lands after a new one.
  static readonly layer = this.toLayer(({ text }) =>
    Effect.sleep(Num.max(100, 1500 - text.length * 200)).pipe(
      Effect.as(
        AskPanelMessage.CompletedSuggestAsk({
          suggestion: Arr.findFirst(madeUpAsks, (ask) => pipe(ask, Str.startsWith(text))),
        }),
      ),
    ),
  )
}

/*
 * STEP 5. The component: `update` returns the new Model and the Commands to run, and stays pure.
 *
 * ⚛️ `useState` beside `useEffect`. No effect watches a state to start work: the message that needs
 *    the work asks for it, in the same row that changes the Model.
 * 🔬 `ui/Component.ts › run`: `$.set(…).run(…)` adds the Commands to a list beside the Model.
 *    Nothing has run when `update` returns, so a test reads the list.
 *
 * `NoDeps`: the work of both Commands is still missing. The tests take this one and give their own.
 */
export const AskPanelNoDeps = Html.component({
  message: AskPanelMessage,
  model: AskPanelModel,
  name: 'AskPanel',
  /*
   * What is kept of the Model when it is saved: here by a save of this file, under a Router also
   * for Back and forward, a later lesson.
   * 🧪 Delete `restore`: "saves an ask that waits as one with no reply" fails. On the page: save
   *    the deletion, ask "Hi", and save once more within 2 seconds. The panel waits for good and
   *    refuses every ask. After the undo, reload the page in the browser.
   */
  restore: (model) => ({
    ...model,
    status: Match.valueTags(model.status, {
      Failed: (status) => status,
      Idle: (status) => status,
      Replied: (status) => status,
      Waiting: ({ ask }) => AskStatus.Failed({ ask }),
    }),
  }),
}).make({
  init: () => ({ status: AskStatus.Idle(), suggestion: Option.none(), text: '' }),

  update: {
    CompletedSuggestAsk: ($, { suggestion }) => $.evolve({ suggestion }),
    /*
     * 🧪 Return `$.model`: "says that no reply came once the ask fails" fails. On the page "please
     *    fail" waits for good.
     */
    FailedSendAsk: ($, { ask }) => $.evolve({ status: AskStatus.Failed({ ask }) }),
    /*
     * ⚠️ No mode ignores a new run while one goes on, so the guard is ours: `ui/Command.ts › Mode`.
     * A blank ask is refused too, as in the first lesson, whose test covers it.
     * ⚡ A refused ask returns the same Model and no Command, so no view runs.
     * 🧪 Delete `|| isWaiting($.model.status)`: "refuses a second ask while one waits" fails. On
     *    the page ask "Hi", then "again" a second later: the reply to "Hi" ends the wait for
     *    "again".
     * 🧪 Delete `Command.interrupt(SuggestAsk)`: "drops the suggestion still on its way once the
     *    user asks" fails. On the page type "What" and ask at once: a suggestion shows while the
     *    ask waits.
     */
    SubmittedAsk: ($) => {
      const ask = Str.trim($.model.text)
      return isBlank(ask) || isWaiting($.model.status)
        ? $.model
        : $.set({ status: AskStatus.Waiting({ ask }), suggestion: Option.none(), text: '' }).run(
            SendAsk.make({ ask }),
            Command.interrupt(SuggestAsk),
          )
    },
    SucceededSendAsk: ($, { ask, reply }) =>
      $.evolve({ status: AskStatus.Replied({ ask, reply }) }),
    /*
     * 🧪 Delete `suggestion: Option.none()`: "takes the old suggestion away once the text changes"
     *    fails. On the page type "What", wait for the suggestion, and type "zzz" in its place: the
     *    old suggestion stays a moment.
     * 🧪 Always run `SuggestAsk.make({ text })`: "suggests nothing for an empty box" fails. On the
     *    page type a letter and delete it: "How does a Layer work?" shows, as every text starts
     *    with an empty one.
     */
    UpdatedText: ($, { text }) =>
      $.evolve({ suggestion: Option.none(), text }).run(
        isBlank(text) ? Command.interrupt(SuggestAsk) : SuggestAsk.make({ text }),
      ),
  },

  // ⚛️ `{isLoading && …}{error && …}{data && …}` becomes one choice with a row per status.
  view: (h, model) =>
    h.section.class('ask-panel').children(
      h.form.on('submit', AskPanelMessage.SubmittedAsk()).children(
        h.label.attr('for', textId).children('Message'),
        h.input
          .attr('id', textId)
          .value(model.text)
          .on('input', ({ value }) => AskPanelMessage.UpdatedText({ text: value })),
        h.button.attr('data-waiting', isWaiting(model.status) ? '' : undefined).children('Ask'),
      ),
      Option.match(model.suggestion, {
        onNone: () => null,
        onSome: (suggestion) =>
          h.p.class('ask-panel__suggestion').children(`Suggestion: ${suggestion}`),
      }),
      Match.valueTags(model.status, {
        Failed: ({ ask }) => h.p.attr('role', 'alert').children(`No reply to "${ask}"`),
        Idle: () => null,
        Replied: ({ ask, reply }) =>
          h.div.children(
            h.p.class('ask-panel__ask').children(`You asked: ${ask}`),
            h.p.children(reply),
          ),
        Waiting: ({ ask }) => h.p.children(`Waiting for a reply to "${ask}"`),
      }),
    ),
})

/*
 * STEP 6. Its Layer: the real work, given to the component in one place.
 *
 * ⚛️ A client that the component's module imports, which a test then has to mock.
 * 🔬 `ui/Component.ts › provide`: `AskPanel` is the same component with the Layer attached. Without
 *    it `main.ts` does not compile, as `SendAsk` and `SuggestAsk` are still asked for.
 * ⚠️ A save of this file now reloads the page, where the first lesson was swapped in place: the
 *    devtools swap only a component with no Layer, `ui/html/internal/hotOn.ts › plain`. Your text
 *    and the last reply come back; the browser's own reload starts the panel empty.
 *
 * On the page, ask something and type fast, then open the devtools: each Command is a row,
 * `started`, then `ended`. A suggestion cut by the next one reads `interrupted (switch)`, one cut
 * by the ask reads `interrupted`. The *Commands* filter keeps each Command with the message that
 * asked for it.
 */
export const AskPanelLayer = Layer.mergeAll(SendAsk.layer, SuggestAsk.layer)

export const AskPanel = Component.provide(AskPanelNoDeps, AskPanelLayer)

/*
 * YOUR CHANGE. A "Try again" button beside an ask that got no reply: a new message, its row in
 * `update`, which returns the Command, and the button. What was typed meanwhile stays in the box.
 *
 * Paste this test at the end of `describe` in `__tests__/ask-panel.test.ts`, see it fail, and make
 * it pass:
 *
 *   it.effect('sends a failed ask again once the user clicks Try again', () =>
 *     Effect.gen(function* () {
 *       const play = yield* HtmlPlay.fromCase(AskPanelCases.empty)
 *       yield* play.type(box, 'please fail')
 *       yield* play.click(askButton)
 *       yield* TestClock.adjust('2 seconds')
 *       yield* play.type(box, 'second')
 *
 *       yield* play.click(HtmlLocator.role('button', { name: 'Try again' }))
 *
 *       yield* play.expect(Locator.text('Waiting for a reply to "please fail"')).toExist()
 *       assert.strictEqual(play.root.model()?.text, 'second')
 *       yield* TestClock.adjust('2 seconds')
 *       yield* play.expect(Locator.text('No reply to "please fail"')).toExist()
 *     }).pipe(Effect.provide(TestHost.layer())),
 *   )
 */
