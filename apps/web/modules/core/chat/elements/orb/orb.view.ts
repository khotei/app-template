import type { Html } from 'effect/ui/html'

/** The assistant's sign, at rest: a ball of glass, which a screen reader passes over. */
export const Orb = <M>(h: Html.H<M>) =>
  h.div.attr('aria-hidden', 'true').class('size-14 shrink-0 rounded-full orb shadow-rim')
