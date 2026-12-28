import type { View } from 'effect/ui'
import type { Html } from 'effect/ui/html'

/**
 * The page's frame: the panel, as high as the screen, and in it the page's content, which alone
 * scrolls. The box that scrolls is the container the content's own looks ask how wide they are.
 */
export const PageFrame = <M, C extends View.Children<M>>(
  h: Html.H<M>,
  { content }: { readonly content: C },
) =>
  h.div
    .class('flex h-dvh flex-col p-2')
    .children(
      h.div
        .class(
          'lit flex min-h-0 grow flex-col overflow-hidden rounded-xl border border-border bg-panel shadow-edge',
        )
        .children(
          h.div
            .class(
              '@container flex min-h-0 grow flex-col overflow-y-auto overscroll-contain px-4 -outline-offset-2',
            )
            .children(
              h.div
                .class('mx-auto flex w-full max-w-reading shrink-0 grow flex-col')
                .children(...content),
            ),
        ),
    )
