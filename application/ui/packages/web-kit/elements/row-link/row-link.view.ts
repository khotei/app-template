import type { Html } from 'effect/ui/html'

/** A link that is a row, as wide as its place leaves it. */
export const RowLink = <M>(h: Html.H<M>, href: string) =>
  h.a
    .attr('href', href)
    .class(
      'flex h-11 shrink-0 items-center gap-2 rounded-full px-3 text-label whitespace-nowrap hover:bg-foreground/5 hover:shadow-rim focus-visible:bg-foreground/5 focus-visible:shadow-rim active:shadow-well motion-safe:transition motion-safe:duration-120 motion-safe:active:translate-y-px motion-safe:active:scale-97 md:h-10',
    )
