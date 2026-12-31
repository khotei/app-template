import { Match } from 'effect'
import { Component, Mount } from 'effect/ui'
import { type Html, HtmlMount } from 'effect/ui/html'

import { LoadStatus } from '#web-kit/elements/load-status/load-status.view'

/**
 * At the top it has its room before it says a thing: what grows there grows out of the sight of who is
 * at the top already. The room is a failure's on a phone: its text, its button and the space around.
 */
const sideLooks = {
  bottom: { room: '', strip: 'bottom-0' },
  top: { room: 'flex min-h-21 flex-col justify-center', strip: 'top-0' },
} as const

/** Whether more may come, for which the room is kept. */
const keepsRoom = { end: false, failed: true, idle: true, loading: true } as const

/**
 * What stands at the end of a list read page by page, in a box that scrolls: at `idle` it sends
 * `onReach` once that end comes near, and at `end` nothing is left to read. It is drawn before the
 * list is read too, at `end`, as its `LoadStatus` is. Its `side` is the one of the list it stands at.
 */
export const LoadMore = <M>(
  h: Html.H<M>,
  {
    onReach,
    onRetry,
    side = 'bottom',
    state,
    texts,
  }: {
    readonly onReach: NoInfer<M>
    readonly onRetry: NoInfer<M>
    readonly side?: keyof typeof sideLooks
    readonly state: 'end' | 'failed' | 'idle' | 'loading'
    readonly texts: { readonly failed: string; readonly loading: string; readonly retry: string }
  },
) => {
  const look = sideLooks[side]
  const Quiet = LoadStatus(h, { onRetry, state: 'quiet', texts })

  return h.div.class('relative', keepsRoom[state] && look.room).children(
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
          .class('pointer-events-none absolute left-0 h-80 w-px', look.strip)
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
