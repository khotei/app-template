import { Schema } from 'effect'
import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { AppKit } from '#ui-learning/l09-kit/app-kit'

/*
 * The feature. The question, the diagram and how to run it are at the top of `app-kit.ts`, STEP 1
 * and 2, which comes first.
 *
 * STEP 4. The Model holds what the pieces show, and whether the dialog is open.
 *
 * ⚛️ `const [open, setOpen] = useState(false)` for `open` and `onOpenChange`: the kit has only this
 *    controlled form, no `defaultOpen`.
 * 🔬 `ui/kit/Dialog.ts › dismiss`: Cancel and Escape emit `RequestedClose` and close nothing. The
 *    dialog's own Model holds the steps of its fade.
 */
export const ChatSettingsModel = Schema.Struct({
  isArchived: Schema.Boolean,
  isDeleteOpen: Schema.Boolean,
  isNotifying: Schema.Boolean,
  messageCount: Schema.Int,
})

export const ChatSettingsMessage = UiSchema.TaggedEnum({
  ConfirmedDelete: {},
  RequestedDeleteDialog: { isOpen: Schema.Boolean },
  ToggledArchived: { isOn: Schema.Boolean },
  ToggledNotify: { isOn: Schema.Boolean },
})

export const ChatSettings = Html.component({
  message: ChatSettingsMessage,
  model: ChatSettingsModel,
  name: 'ChatSettings',
}).make({
  init: () => ({ isArchived: false, isDeleteOpen: false, isNotifying: true, messageCount: 12 }),

  update: {
    /*
     * ⚠️ The red answer is this app's own button, so the kit does not hear it, and each feature
     *    closes the dialog itself. With `dialog.close(…)` around that button in `AppKit` the kit
     *    would ask for the close, and one click would send two `effect/ui` messages.
     * 🧪 Delete `isDeleteOpen: false`: "deletes the messages once the user confirms" fails. On the
     *    page the chat has 0 messages, and the dialog stays.
     */
    ConfirmedDelete: ($) => $.evolve({ isDeleteOpen: false, messageCount: 0 }),
    // To refuse a close, say while a delete is running, return `$.model` where `isOpen` is false.
    RequestedDeleteDialog: ($, { isOpen }) => $.evolve({ isDeleteOpen: isOpen }),
    ToggledArchived: ($, { isOn }) => $.evolve({ isArchived: isOn }),
    ToggledNotify: ($, { isOn }) => $.evolve({ isNotifying: isOn }),
  },

  /*
   * STEP 5. The feature draws no switch and no dialog: it says which words, which value and which
   * `effect/ui` message. Its one class is its own layout.
   *
   * ⚠️ `ConfirmDialog` is called on every run, open or closed. Behind a condition,
   *    `model.isDeleteOpen ? … : null`, the button that opens the dialog would go too, so nothing
   *    could open it, and with the dialog's instance the fade on the way out.
   *
   * In the devtools the page is two instances, `ChatSettings` and `Dialog[]`: the switches and
   * `AppKit` are nowhere, as they are only calls. A click on "Delete messages" is `ClickedTrigger`
   * of `Dialog[]`, then `RequestedDeleteDialog` of `ChatSettings`: the kit asks, the feature opens.
   */
  view: (h, model) =>
    h.section.class('chat-settings').children(
      h.h2.children(`Layers, ${model.messageCount} messages`),
      AppKit.SettingSwitch(h, {
        isOn: model.isNotifying,
        label: 'Notify me of replies',
        onToggle: (isOn) => ChatSettingsMessage.ToggledNotify({ isOn }),
      }),
      AppKit.SettingSwitch(h, {
        isOn: model.isArchived,
        label: 'Archived',
        onToggle: (isOn) => ChatSettingsMessage.ToggledArchived({ isOn }),
      }),
      AppKit.ConfirmDialog(h, {
        action: 'Delete messages',
        isOpen: model.isDeleteOpen,
        onConfirm: ChatSettingsMessage.ConfirmedDelete(),
        onToggle: (isOpen) => ChatSettingsMessage.RequestedDeleteDialog({ isOpen }),
        question: 'Delete every message?',
        warning: 'The chat stays, empty. You cannot undo this.',
      }),
    ),
})

/*
 * So the design system is a file of functions and its CSS. It imports no feature, and a feature
 * imports nothing of `effect/ui/kit`. In a larger app that file is a folder: `components/` in the
 * library's guide. For `apps/web` it would be `packages/ui`, the one workspace the web imports, and
 * that is not decided yet. The library's own menu, which the sixth lesson names, tabs or a select
 * join it the way `ConfirmDialog` did: the kit's are headless too. A wrapper whose caller still
 * draws the content, `AppDialog`, is in the guide,
 * `repos/effect/ai-docs/src/90_ui/11_kit/20_styled-wrappers.ts`.
 *
 * YOUR CHANGE. An archived chat sends no notices, so while "Archived" is on, "Notify me of replies"
 * can't be turned, and keeps its value for later. The kit's `Switch` has a prop for it, `disabled`.
 * Decide what goes in `AppKit` and what stays here, and give the look one rule in `app-kit.css`, by
 * the attribute the kit then writes.
 *
 * Paste these tests at the end of `describe('ChatSettings')` in `__tests__/chat-settings.test.ts`,
 * see the first fail, and make both pass:
 *
 *   it.effect('locks the notices of an archived chat, and keeps their value', () =>
 *     Effect.gen(function* () {
 *       const play = yield* HtmlPlay.fromCase(ChatSettingsCases.resting)
 *
 *       yield* play.click(HtmlLocator.role('switch', { name: 'Archived' }))
 *
 *       const notify = HtmlLocator.role('switch', { checked: true, name: 'Notify me of replies' })
 *       yield* play.expect(notify).toBeDisabled()
 *       // The button and its thumb: the kit's prop marks both, and the other switch has no mark.
 *       yield* play.expect(Locator.attr('data-disabled')).toHaveCount(2)
 *     }).pipe(Effect.provide(TestHost.layer())),
 *   )
 *
 *   it.effect('gives the notices back once the chat is no longer archived', () =>
 *     Effect.gen(function* () {
 *       const play = yield* HtmlPlay.fromCase(ChatSettingsCases.resting)
 *       yield* play.click(HtmlLocator.role('switch', { name: 'Archived' }))
 *       yield* play.click(HtmlLocator.role('switch', { name: 'Archived' }))
 *
 *       yield* play.click(HtmlLocator.role('switch', { name: 'Notify me of replies' }))
 *
 *       yield* play
 *         .expect(HtmlLocator.role('switch', { checked: false, name: 'Notify me of replies' }))
 *         .toExist()
 *     }).pipe(Effect.provide(TestHost.layer())),
 *   )
 *
 * The tests can't see your CSS rule: look at the page. Nor can they see where you put the reason.
 * In a right answer `app-kit.ts` still names no archive, and this file still imports nothing of
 * `effect/ui/kit`.
 */
