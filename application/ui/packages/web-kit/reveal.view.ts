import type { Html } from 'effect/ui/html'

/** The box whose pointer or focus brings the `Reveal`s in it into sight. */
export const RevealOwner = <M>(h: Html.H<M>) => h.div.class('group/owner')

/**
 * What is in sight only while the `RevealOwner` around it is pointed at or holds the focus, and
 * always where nothing can hover. Of two owners, one in the other, either shows it.
 */
export const Reveal = <M>(h: Html.H<M>) =>
  h.div.class(
    'transition-opacity duration-120 group-focus-within/owner:opacity-100 group-hover/owner:opacity-100 [@media(hover:hover)]:opacity-0',
  )
