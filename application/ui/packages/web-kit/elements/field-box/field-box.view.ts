import type { Html } from 'effect/ui/html'

/**
 * The box a text is written in: its caller puts a `FieldWell` in it, and what is said of the text
 * under that. It shows the focus of the `textarea` in it; while one writes, the rim of a primary
 * button in it turns.
 */
export const FieldBox = <M>(h: Html.H<M>) =>
  h.div.class(
    'flex flex-col rounded-2xl glass p-1.5 shadow-raised outline-offset-3 outline-accent has-[textarea:focus-visible]:outline-2 motion-safe:not-has-data-disabled:has-[textarea:focus-visible]:animate-metal-turn',
  )

/**
 * Where a `FieldBox` holds the `textarea` and what acts on it. The space before the text is the
 * field's own, so that a press there reaches it. It shows that the text is refused, as the field's
 * own `aria-invalid` says.
 */
export const FieldWell = <M>(h: Html.H<M>) =>
  h.div.class(
    'flex items-end rounded-xl bg-well py-1.5 pr-1.5 shadow-well -outline-offset-1 outline-danger has-aria-invalid:outline',
  )
