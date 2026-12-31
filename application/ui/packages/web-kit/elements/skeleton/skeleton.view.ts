import type { Html } from 'effect/ui/html'

/**
 * The shape of a line still to come, as wide as its caller has it. A screen reader passes it over:
 * the status around it says what loads.
 */
export const Skeleton = <M>(h: Html.H<M>) =>
  h.div
    .attr('aria-hidden', 'true')
    .class('h-3 rounded-full bg-foreground/10 motion-safe:animate-breathe')
