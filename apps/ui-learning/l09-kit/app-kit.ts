import type { Html } from 'effect/ui/html'
import { AlertDialog, Switch } from 'effect/ui/kit'

/*
 * The kit, styled once: where does the design system live?
 *
 *   effect/ui/kit   behaviour, ARIA, focus and data attributes, no look
 *     │ parts
 *     ▼
 *   AppKit          the app's markup and class names, here, and their look, in `app-kit.css`
 *     │ SettingSwitch(h, …), ConfirmDialog(h, …)
 *     ▼
 *   ChatSettings    a feature: what is on and what is asked, no markup of a switch or a dialog
 *
 *   React                                  here
 *   Radix, `@radix-ui/react-switch`        `effect/ui/kit`
 *   shadcn/ui, `components/ui/switch.tsx`  `AppKit.SettingSwitch`
 *   `data-[state=checked]:bg-primary`      `[data-checked]` in `app-kit.css`
 *
 * Read this file, STEP 1 and 2, then `app-kit.css`, STEP 3, then `chat-settings.ts`, STEP 4 and 5,
 * and make the change at its end. The markers and `ui/` are explained at the top of the first two
 * lessons.
 *
 * A save of a `.ts` file here reloads the page and keeps the Model, so a dialog left open is open
 * again: `ui/html/internal/hotOn.ts › reuses` swaps no component that draws a child's `view`, as
 * `ChatSettings` draws the dialog's. A save of `app-kit.css` shows at once, with no reload: change
 * the look with the dialog open. The browser's own reload starts from `init`.
 *
 * Run it from the repository's root:
 *   bun --bun vitest run --project unit apps/ui-learning/l09-kit
 *   make ui-learning-dev, then open `/l09-kit` at the URL it prints; `/__workbench/` lists the
 *   cases
 */

/**
 * The app's own pieces over the library's kit, for any component to call. It knows no chat.
 *
 * A class that only groups functions, never made with `new`: this project's form for a function
 * that a file exports.
 */
export class AppKit {
  /*
   * STEP 1. `SettingSwitch`, a piece over a kit piece that has no state either.
   *
   * ⚛️ The `Switch` that shadcn/ui copies into your project, here with its label.
   * 🔬 `ui/kit/Switch.ts › Switch` is a function of `h`, as the fourth lesson's pieces are, and it
   *    hands `view` its parts, as the sixth lesson's menu does. No instance, so no `key`.
   * ⚠️ It writes its attributes last, `forward` there. A `role` of yours is lost, chained before
   *    the part or after it, and a `click` of yours on the button fails the view.
   * ⚠️ The kit draws no name for a switch, and says nothing if it has none. The `label` around it
   *    is the name, and a click on the words turns the switch too.
   */
  static readonly SettingSwitch = <M>(
    h: Html.H<M>,
    {
      isOn,
      label,
      onToggle,
    }: {
      readonly isOn: boolean
      readonly label: string
      readonly onToggle: (isOn: boolean) => M
    },
  ) =>
    Switch(h, {
      /*
       * What the user asked for, turned into the caller's `effect/ui` message.
       * 🧪 Delete this line: both rows of "turns … over and leaves the other switch" fail. On the
       *    page a click changes nothing.
       */
      onToggle: ({ checked }) => onToggle(checked),
      props: { checked: isOn },
      view: (parts) =>
        h.label.class('setting-switch').children(
          label,
          parts
            .root(h.button.class('setting-switch__button'))
            /*
             * 🧪 Write `h.span.class('setting-switch__thumb')` alone, without `parts.thumb(…)`:
             *    "marks setting-switch__thumb for the CSS while the switch is on" fails. On the
             *    page the button changes its colour, and the thumb stays on the left.
             */
            .children(parts.thumb(h.span.class('setting-switch__thumb'))),
        ),
    })

  /*
   * STEP 2. `ConfirmDialog`, a piece over a kit component. Which popup to take, by who closes it:
   *
   *   the browser, and nobody can refuse it   `.popover('auto', open)`, the sixth lesson's menu
   *   the caller, asked by any way out        `Dialog`, or `Popover`, placed beside its button
   *   the caller, asked by all but a press    `AlertDialog`, a question that needs an answer
   *   outside
   *
   * The browser's own modal, `h.dialog.modal(open)`, shuts off all outside it, a toast too. The
   * kit's leaves the kit's own toast usable, so the library's guide takes the kit's.
   *
   * ⚛️ `<AlertDialog open onOpenChange>` of shadcn/ui, with its elements written once.
   * 🔬 `ui/kit/AlertDialog.ts › AlertDialog` is the kit's `Dialog`, a headless component, with
   *    three props and the role `alertdialog` fixed. So this piece makes an instance, `Dialog[]` in
   *    the devtools.
   * ⚠️ Two of them in one view need a `key` each, or the view fails: `renders two children at
   *    Dialog[]`. No caller has two, so this piece takes no `key`: the cure would be an option
   *    here, not a change at the call.
   * 🧪 Write `Dialog as AlertDialog` in the import: "says what the answer costs" and "asks before
   *    it deletes" fail, by the role alone. The page shows the rest: a press outside closes the
   *    dialog.
   * ⚡ The steps of the fade run the `view` below, and not the caller's.
   */
  static readonly ConfirmDialog = <M>(
    h: Html.H<M>,
    {
      action,
      isOpen,
      onConfirm,
      onToggle,
      question,
      warning,
    }: {
      readonly action: string
      readonly isOpen: boolean
      readonly onConfirm: M
      readonly onToggle: (isOpen: boolean) => M
      readonly question: string
      readonly warning: string
    },
  ) =>
    AlertDialog(h, {
      /*
       * The kit asks and the caller decides: both requests call one function, with a yes or a no.
       * 🧪 Write `() => undefined` for `RequestedClose`: "closes on Cancel, and confirms nothing"
       *    fails. On the page neither Cancel nor Escape closes the dialog.
       */
      onEmit: {
        RequestedClose: () => onToggle(false),
        RequestedOpen: () => onToggle(true),
        // The fade is over: nothing here waits for it.
        Settled: () => undefined,
      },
      props: { open: isOpen },
      view: (dialog) =>
        h.div.children(
          dialog.trigger(h.button.class('confirm-dialog__trigger')).children(action),
          // `portal` answers `undefined` while the dialog is closed, hence the `?.`.
          dialog.portal(h.div)?.children(
            dialog.backdrop(h.div.class('confirm-dialog__backdrop')),
            dialog.viewport(h.div.class('confirm-dialog__viewport')).children(
              dialog.popup(h.div.class('confirm-dialog__popup')).children(
                dialog.title(h.h2).children(question),
                dialog.description(h.p).children(warning),
                /*
                 * Two parts on one button: a part takes a builder and gives it back. The focus
                 * goes to the harmless answer, so Enter twice on the button that opens the dialog
                 * deletes nothing.
                 * 🧪 Put `initialFocus` around the other button instead: "asks for the focus on
                 *    Cancel" fails. On the page, with the dialog closed, press Enter twice on
                 *    "Delete messages": 0 messages.
                 * ⚠️ Either answer gives the focus back to the button that opens the dialog, so
                 *    Enter twice on an answer asks again: after the red one, about 0 messages.
                 * ⚠️ The mouse has no such guard. In a window under about 540 px wide and 290 to
                 *    430 px high a part of the red answer can lie over the button that opens the
                 *    dialog. A double click there deletes, and with the dialog open deletes and
                 *    asks again.
                 */
                dialog
                  .initialFocus(dialog.close(h.button.class('confirm-dialog__cancel')))
                  .children('Cancel'),
                // The kit gives its own buttons this type. Without it a button submits its form.
                h.button
                  .class('confirm-dialog__confirm')
                  .attr('type', 'button')
                  .on('click', onConfirm)
                  .children(action),
              ),
            ),
          ),
        ),
    })
}
