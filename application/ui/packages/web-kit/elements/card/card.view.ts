import type { Html } from 'effect/ui/html'

const surfaceLooks = {
  glass: 'glass shadow-raised',
  solid: 'border border-border bg-card shadow-edge',
} as const

/**
 * A raised surface: a `solid` one stands on the panel, a `glass` one floats over what is on it. Its
 * caller rounds it and sets the room in it.
 */
export const Card = <M>(
  h: Html.H<M>,
  { surface = 'solid' }: { readonly surface?: keyof typeof surfaceLooks } = {},
) => h.div.class(surfaceLooks[surface])

/** What went wrong, in one line, where it did. */
export const InlineAlert = <M>(h: Html.H<M>, text: string) =>
  Card(h)
    .class('rounded-lg px-4 py-3')
    .attr('role', 'alert')
    .children(h.p.class('text-label').children(text))
