import type { View } from 'effect/ui'
import type { Html } from 'effect/ui/html'

const startLooks = { end: 'flex-col-reverse', top: 'flex-col' } as const

/**
 * What a page fills of `main`, which the web draws around every page: its content, which alone
 * scrolls, over the foot. A page that opens at its `end` stays there as its content grows, until its
 * reader scrolls up.
 */
export const PageFrame = <M, C extends View.Children<M>, F extends View.Children<M> = []>(
  h: Html.H<M>,
  {
    content,
    foot,
    opensAt = 'top',
  }: {
    readonly content: C
    readonly foot?: F | undefined
    readonly opensAt?: keyof typeof startLooks
  },
) =>
  h.div
    .class('flex min-h-0 grow flex-col')
    .children(
      h.div
        .class(
          'flex min-h-0 grow overflow-y-auto overscroll-contain px-4 -outline-offset-2',
          startLooks[opensAt],
        )
        .children(
          h.div
            .class('mx-auto flex w-full max-w-reading shrink-0 grow flex-col')
            .children(...content),
        ),
      foot !== undefined &&
        h.div
          .class('shrink-0 p-4')
          .children(
            h.div.class('mx-auto flex w-full max-w-reading flex-col gap-2').children(...foot),
          ),
    )
