import type { Html } from 'effect/ui/html'

const surfaceLooks = {
  glass: 'glass shadow-raised',
  solid: 'border border-border bg-card shadow-edge',
} as const

/** A raised surface: a `solid` one stands on the panel, a `glass` one floats over what is on it. */
export const Card = <M>(
  h: Html.H<M>,
  { surface = 'solid' }: { readonly surface?: keyof typeof surfaceLooks } = {},
) => h.div.class('rounded-lg px-4 py-3', surfaceLooks[surface])

/** What went wrong, in one line, where it did. */
export const InlineAlert = <M>(h: Html.H<M>, text: string) =>
  Card(h).attr('role', 'alert').children(h.p.class('text-label').children(text))
