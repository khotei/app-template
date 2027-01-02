import type { Html } from 'effect/ui/html'

const rowLook = 'flex h-11 shrink-0 items-center px-3 md:h-10'

/**
 * A link that is a row, as wide as its place leaves it. The `current` one, to the page that is open,
 * has a mark beside it, which its box leaves room for.
 */
export const RowLink = <M>(
  h: Html.H<M>,
  { current, href }: { readonly current: boolean; readonly href: string },
) =>
  h.a
    .attrs({ 'aria-current': current ? 'page' : undefined, href })
    .class(
      rowLook,
      'relative gap-2 rounded-full text-label whitespace-nowrap hover:bg-foreground/5 hover:shadow-rim focus-visible:bg-foreground/5 focus-visible:shadow-rim active:shadow-well motion-safe:transition motion-safe:duration-120 motion-safe:active:translate-y-px motion-safe:active:scale-97 aria-[current=page]:text-foreground aria-[current=page]:before:absolute aria-[current=page]:before:-left-1.25 aria-[current=page]:before:h-4 aria-[current=page]:before:w-0.75 aria-[current=page]:before:rounded-full aria-[current=page]:before:bg-accent',
    )

/** The row of a `RowLink` still to come, with a `Skeleton` in it. */
export const SkeletonRow = <M>(h: Html.H<M>) => h.div.class(rowLook)
