import type { Html } from 'effect/ui/html'

/** The user as the side panel shows them: a guest, as nobody signs in yet. `narrow` leaves the letter alone in sight. */
export const GuestCard = <M>(h: Html.H<M>, { narrow }: { readonly narrow: boolean }) =>
  h.div
    .class(
      'flex shrink-0 items-center gap-3 text-label text-muted-foreground',
      narrow ? 'h-11 px-2.5' : 'h-14 px-3',
    )
    .children(
      h.span
        .attr('aria-hidden', 'true')
        .class('flex size-9 shrink-0 items-center justify-center rounded-full bg-well shadow-well')
        .children('G'),
      h.span.class(narrow && 'sr-only').children('Guest'),
    )
