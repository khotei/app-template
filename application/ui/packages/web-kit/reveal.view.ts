import type { Html } from 'effect/ui/html'

/**
 * What is in sight only while its owner is pointed at or holds the focus, and always where nothing
 * can hover. The owner is the element around it with the class `group/owner`; of two, one in the
 * other, either shows it.
 */
export const Reveal = <M>(h: Html.H<M>) =>
  h.div.class(
    'transition-opacity duration-120 group-focus-within/owner:opacity-100 group-hover/owner:opacity-100 [@media(hover:hover)]:opacity-0',
  )
