import type { Html } from 'effect/ui/html'

/** Work under way, a status a screen reader says by its `label`. */
export const Spinner = <M>(h: Html.H<M>, label: string) =>
  h.div
    .attr('role', 'status')
    .attr('aria-label', label)
    .class(
      'size-6 motion-safe:animate-spin rounded-full border-2 border-border border-t-foreground',
    )
