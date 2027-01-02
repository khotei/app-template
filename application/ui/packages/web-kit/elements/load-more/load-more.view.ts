import { Component, Mount } from 'effect/ui'
import { type Html, HtmlMount } from 'effect/ui/html'

import { LoadStatus } from '#web-kit/elements/load-status/load-status.view'

const statusStates = {
  end: 'quiet',
  failed: 'failed',
  idle: 'quiet',
  loading: 'loading',
} as const

/**
 * What stands at the end of a list read page by page, in a box that scrolls: at `idle` it sends
 * `onReach` once that end comes near, and at `end` nothing is left to read. It is drawn before the
 * list is read too, at `end`, as its `LoadStatus` is.
 */
export const LoadMore = <M>(
  h: Html.H<M>,
  {
    onReach,
    onRetry,
    state,
    texts,
  }: {
    readonly onReach: NoInfer<M>
    readonly onRetry: NoInfer<M>
    readonly state: keyof typeof statusStates
    readonly texts: { readonly failed: string; readonly loading: string; readonly retry: string }
  },
) => {
  const Status = LoadStatus(h, { onRetry, state: statusStates[state], texts })

  return h.div.class('relative').children(
    Status,
    /*
     * WORKAROUND(no issue): `OnScreen` takes no scrolling box as its `root`, and its margin
     * reaches out of the window alone, so the strip itself reaches over the last items. It can
     * go for a `rootMargin` once `OnScreen` takes that box.
     */
    state === 'idle' &&
      h.div
        .attr('aria-hidden', 'true')
        .class('pointer-events-none absolute bottom-0 left-0 h-80 w-px')
        .onMount(
          HtmlMount.OnScreen({}).pipe(
            Mount.map((onScreen) => (onScreen ? onReach : Component.noop)),
          ),
        ),
  )
}
