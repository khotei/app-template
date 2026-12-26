import { Effect, Match, Schema, Stream } from 'effect'
import { Command, Component, Subscription, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

/*
 * Work that lasts: what becomes of an effect with a cleanup?
 *
 *   type 'H'  ─▶ draft 'H'   ─▶ autosave:"H"  ──✂ cut by the next key
 *   type 'i'  ─▶ draft 'Hi'  ─▶ autosave:"Hi" ── 2 s ──▶ RequestedSave ─▶ SaveDraft, a Command
 *   saved     ─▶ saved 'Hi'  ─▶ no timer, as the two are equal
 *
 *   what you would say               what it is here
 *   when it happens, do this once    a Command: the second lesson
 *   while it is so, keep doing this  a Subscription: this one
 *   while this element is there      a mount: the eleventh lesson
 *   show what the server has         a query: the twelfth lesson
 *
 * So a part of the Model says what should run, and nobody starts or stops it. A chat's connection,
 * a clock and the keys of the whole page are the same: `ui/html/HtmlSubscription.ts › shortcuts`.
 *
 * Read this file from STEP 1 to STEP 5, then make the change at the end. The markers and `ui/` are
 * explained at the top of the first two lessons.
 *
 * A save of this file reloads the page and keeps the Model. The browser's own reload starts empty.
 *
 * Run it from the repository's root:
 *   bun --bun vitest run --project unit apps/ui-learning/l15-subscription
 *   make ui-learning-dev, then open `/l15-subscription` at the URL it prints; `/__workbench/` lists
 *   the cases
 */

/*
 * STEP 1. The Model: the text in the box, and the text the server last confirmed.
 *
 * ⚛️ `isDirty`, a state set in one handler and cleared in another. Here nobody sets it: the two
 *    texts differ or they don't, and a text typed back to what was saved is saved, if no save runs.
 */
export const AutosavedDraftModel = Schema.Struct({ draft: Schema.String, saved: Schema.String })

const isUnsaved = ({ draft, saved }: typeof AutosavedDraftModel.Type) => draft !== saved

export const AutosavedDraftMessage = UiSchema.TaggedEnum({
  // It doesn't say who asked: the pause in the typing does now, and your change adds a second.
  RequestedSave: {},
  SucceededSaveDraft: { text: Schema.String },
  UpdatedDraft: { text: Schema.String },
})

/*
 * STEP 2. The save, a Command as in the second lesson. The server is made up and slow: 3 seconds.
 * `Effect.as` puts a value, here the `effect/ui` message, in place of what the sleep gives.
 *
 * ⚛️ A chain of promises, or a `savingRef` that a second save checks.
 * 🔬 `ui/Command.ts › Mode`: in a `queue` a run starts once the earlier ones have ended. Without it
 *    two saves overlap, and the older text may reach the server last.
 * ⚠️ `switch` would cut the save that runs, and nobody knows then what the server kept.
 * 🧪 Delete `mode: 'queue'`: "starts a save only once the one before it has ended" fails. On the
 *    page type "Hi", and "!" as soon as it says "Saving…". Once it says "Saved", open the devtools:
 *    in the *Lifecycle* of the top row the second `SaveDraft` starts before the first has ended.
 */
export class SaveDraft extends Command.Service<SaveDraft>()(
  '@app-template/apps/ui-learning/l15-subscription/SaveDraft',
  { args: { text: Schema.String }, mode: 'queue', success: AutosavedDraftMessage },
) {
  static readonly layer = this.toLayer(({ text }) =>
    Effect.sleep('3 seconds').pipe(Effect.as(AutosavedDraftMessage.SucceededSaveDraft({ text }))),
  )
}

const textId = 'autosaved-draft-text'

export const AutosavedDraftNoDeps = Html.component({
  message: AutosavedDraftMessage,
  model: AutosavedDraftModel,
  name: 'AutosavedDraft',
}).make({
  init: () => ({ draft: '', saved: '' }),

  /*
   * STEP 3. `subscriptions`: what should be running for this Model. Here a timer, while the draft
   * is unsaved.
   *
   * ⚛️ useEffect(() => {
   *      if (draft === saved) return
   *      const timer = setTimeout(save, 2000)
   *      return () => clearTimeout(timer)
   *    }, [draft, saved])
   *
   *    The `if` is the `&&`, the draft is the second argument, and the cleanup is not written: a
   *    `Stream` that is cut closes what it opened. A `Stream` is an Effect that may give many
   *    values, each of them an `effect/ui` message here. This one gives one, and ends.
   * 🔬 `ui/internal/subscriptionRun.ts › reconcile` compares this list with the one before, by key:
   *    it stops a key that is gone, then starts a new one, and leaves the rest alone. The key is
   *    the name and the deps, `autosave:"Hi"`: `ui/internal/subscriptions.ts › keyOf`.
   * ⚡ The list is made after every `effect/ui` message, so keep it cheap. The function inside
   *    `make` runs only when its key is new.
   * ⚠️ No lint tells you of a dep you left out, as `exhaustive-deps` does: a Stream whose key stays
   *    keeps the values it started with. So take them from the function's argument, never from
   *    `model`: `Subscription.make('chat', model.chatId, (chatId) => …)`. This Stream needs none:
   *    `update` reads the draft.
   * ⚠️ `saved` is no dep, though React's lint asks for it: the `&&` reads it, the Stream doesn't.
   * ⚠️ The save isn't in the Stream, or the next key would cut it half way.
   * ⚠️ The timer also stops when its component leaves the page, as a cleanup runs on unmount, and a
   *    save that runs is cut with it. An edit not saved by then is lost, as when the page closes.
   * 🧪 Add `.pipe(Stream.ensuring(Effect.log('cleanup')))` after `Stream.fromEffect(…)`: no test
   *    fails. In the browser's console each key prints "cleanup" for the timer of the key before,
   *    and the last timer prints it as it ends. `Stream.ensuring` is a `finally`: what your own
   *    `return () => …` did goes there.
   * 🧪 Delete `model.draft, () =>`: "saves once, two seconds after the last key" and three more
   *    fail. On the page type a long sentence: it is saved 2 seconds after the first key, and what
   *    you typed after that never is. The key stays `autosave`, and its Stream has ended.
   * 🧪 Give `make` `[model.draft, model.saved]` as deps: "saves what was typed while a save ran"
   *    fails, and so does "lists a timer for the draft while it is unsaved". On the page type "Hi",
   *    and "!" about 2 seconds after it says "Saving…": the save that ends starts the pause again,
   *    so "Not saved yet" stays for 2 seconds, not 1.
   * 🧪 Delete `isUnsaved(model) &&`: "runs no timer once the text is as it was saved" fails. On the
   *    page type nothing: 2 seconds after it opens, it says "Saving…".
   */
  subscriptions: ({ model }) => [
    isUnsaved(model) &&
      Subscription.make('autosave', model.draft, () =>
        Stream.fromEffect(
          Effect.sleep('2 seconds').pipe(Effect.as(AutosavedDraftMessage.RequestedSave())),
        ),
      ),
  ],

  /*
   * STEP 4. `update` doesn't know there is a timer: it starts none and stops none.
   *
   * ⚛️ `clearTimeout` in each handler that changes the text.
   * ⚠️ It can't see that a text is being saved already, as only the view can ask `h.isRunning`. So
   *    one text may go out twice: type "Hi", then "!" as soon as it says "Saving…", and delete it
   *    at once. "Saving…" stays for 6 seconds. It is harmless, as a save writes the whole text.
   * 🧪 In `SucceededSaveDraft` write `saved: $.model.draft`: "saves what was typed while a save ran"
   *    fails. On the page type "Hi", and "!" about 2 seconds after it says "Saving…": it soon says
   *    "Saved", and "Hi!" never went out.
   */
  update: {
    RequestedSave: ($) => $.run(SaveDraft.make({ text: $.model.draft })),
    SucceededSaveDraft: ($, { text }) => $.evolve({ saved: text }),
    UpdatedDraft: ($, { text }) => $.evolve({ draft: text }),
  },

  /*
   * STEP 5. The view: "Saving…" is asked of the runtime, and is not in the Model.
   *
   * ⚛️ `isPending` of a mutation.
   * 🔬 `ui/View.ts › isRunning`: true while a save runs or waits in the queue.
   * ⚡ So a reload needs no `restore`, which the second lesson's `Waiting` did. A save of this file
   *    cuts the save that runs, but while the draft differs from what was saved, the timer is
   *    listed again, and saves it.
   * ⚠️ A draft typed back to what was saved doesn't differ. Type "Hi" and wait for "Saved". Type
   *    "!", delete it once it says "Saving…", and save this file within 3 seconds: the page says
   *    "Saved", though the save it cut may have brought "Hi!" to the server.
   *
   * `Match` over conditions is an `if` with its `else if`s as one value: the first that holds wins.
   */
  view: (h, model) =>
    h.section.class('autosaved-draft').children(
      h.label.attr('for', textId).children('Message'),
      h.textarea
        .attr('id', textId)
        .value(model.draft)
        .on('input', ({ value }) => AutosavedDraftMessage.UpdatedDraft({ text: value })),
      h.p.attr('role', 'status').children(
        Match.value(model).pipe(
          Match.when(
            () => h.isRunning(SaveDraft),
            () => 'Saving…',
          ),
          Match.when(
            (current) => isUnsaved(current),
            () => 'Not saved yet',
          ),
          Match.orElse(() => 'Saved'),
        ),
      ),
    ),
})

/*
 * On the page type "Hi", wait for "Saved", and open the devtools. The *Lifecycle* of the top row
 * holds each timer: `autosave ["H"]`, stopped by the second key, and `autosave ["Hi"]`, stopped
 * once the save has ended.
 */
export const AutosavedDraft = Component.provide(AutosavedDraftNoDeps, SaveDraft.layer)

/*
 * YOUR CHANGE. Type without a pause of 2 seconds, for as long as you like: nothing is saved. Save
 * such a draft too, 10 seconds after it became unsaved and again while the typing goes on. It is
 * one more Subscription in the list, with a name of its own, and no new `effect/ui` message.
 * After a pause both timers may ask for the same text, and "Saving…" then lasts 6 seconds.
 *
 * Paste these tests at the end of `describe` in `__tests__/autosaved-draft.test.ts`. The first
 * fails: make it pass. The second passes already, and has to stay so.
 *
 *   it.effect('saves about every ten seconds while the typing goes on', () =>
 *     Effect.gen(function* () {
 *       const { play, saves } = yield* playRecorded
 *       // A new text each second, the number of that second, the first one now.
 *       const typeOn = ({ from, to }: { from: number; to: number }) =>
 *         Effect.forEach(Arr.range(from, to), (second) =>
 *           play.type(box, `${second}`).pipe(Effect.andThen(TestClock.adjust('1 second'))),
 *         )
 *
 *       yield* typeOn({ from: 1, to: 9 })
 *       const afterNine = yield* Ref.get(saves)
 *       yield* typeOn({ from: 10, to: 10 })
 *       const afterTen = yield* Ref.get(saves)
 *       yield* typeOn({ from: 11, to: 24 })
 *
 *       assert.deepStrictEqual(afterNine, [])
 *       assert.deepStrictEqual(afterTen, ['10'])
 *       assert.lengthOf(yield* Ref.get(saves), 2)
 *     }).pipe(Effect.provide(TestHost.layer())),
 *   )
 *
 *   it.effect('leaves a saved draft alone', () =>
 *     Effect.gen(function* () {
 *       const { play, saves } = yield* playRecorded
 *       yield* play.type(box, 'Hi')
 *
 *       yield* TestClock.adjust('1 minute')
 *
 *       assert.deepStrictEqual(yield* Ref.get(saves), ['Hi'])
 *     }).pipe(Effect.provide(TestHost.layer())),
 *   )
 */
