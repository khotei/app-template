import { Match } from 'effect'
import { Component, Mount } from 'effect/ui'
import { type Html, HtmlMount } from 'effect/ui/html'

import { LoadStatus } from '#web-kit/elements/load-status/load-status.view'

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
    readonly state: 'end' | 'failed' | 'idle' | 'loading'
    readonly texts: { readonly failed: string; readonly loading: string; readonly retry: string }
  },
) => {
  const Quiet = LoadStatus(h, { onRetry, state: 'quiet', texts })

  return h.div.class('relative').children(
    ...Match.value(state).pipe(
      Match.when('end', () => [Quiet]),
      Match.when('idle', () => [
        Quiet,
        /*
         * WORKAROUND(no issue): `OnScreen` takes no scrolling box as its `root`, and its margin
         * reaches out of the window alone, so the strip itself reaches over the last items. It can
         * go for a `rootMargin` once `OnScreen` takes that box.
         */
        h.div
          .attr('aria-hidden', 'true')
          .class('pointer-events-none absolute bottom-0 left-0 h-80 w-px')
          .onMount(
            HtmlMount.OnScreen({}).pipe(
              Mount.map((onScreen) => (onScreen ? onReach : Component.noop)),
            ),
          ),
      ]),
      Match.whenOr('failed', 'loading', (state) => [LoadStatus(h, { onRetry, state, texts })]),
      Match.exhaustive,
    ),
  )
}
