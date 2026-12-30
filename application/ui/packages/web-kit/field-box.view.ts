import type { View } from 'effect/ui'
import type { Html } from 'effect/ui/html'

/**
 * The box a text is written in: a `well` with the `textarea` and what acts on it, over a `note` on
 * what is written. The space before the text is the field's own, so that a press there reaches it.
 * The box shows the field's focus, and that its text is refused, as the field's own `aria-invalid`
 * says; while one writes, the rim of a primary button in it turns.
 */
export const FieldBox = <M, N extends View.Children<M>, W extends View.Children<M>>(
  h: Html.H<M>,
  { note, well }: { readonly note: N; readonly well: W },
) =>
  h.div
    .class(
      'flex flex-col gap-2 rounded-2xl glass p-1.5 shadow-raised outline-offset-3 outline-accent has-[textarea:focus-visible]:outline-2 motion-safe:not-has-data-disabled:has-[textarea:focus-visible]:animate-metal-turn',
    )
    .children(
      h.div
        .class(
          'flex items-end gap-3 rounded-xl bg-well py-1.5 pr-1.5 shadow-well -outline-offset-1 outline-danger has-aria-invalid:outline',
        )
        .children(...well),
      ...note,
    )
