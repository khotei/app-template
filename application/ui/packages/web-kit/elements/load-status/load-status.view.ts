import { Match } from 'effect'
import type { Html } from 'effect/ui/html'

import { Button } from '#web-kit/elements/button/button.view'
import { Icon } from '#web-kit/elements/icon/icon.view'
import { Spinner } from '#web-kit/elements/spinner/spinner.view'

// The room in and around what is said: a region that says nothing has no height, nor a gap beside it.
const stateLooks = { failed: 'gap-2 py-2', loading: 'py-2', quiet: '' } as const

/**
 * How a read goes, beside what it reads: a spinner, or that it failed, with the button that reads
 * again. It is drawn at `quiet` too, where it takes no room, as a screen reader hears a failure only
 * from a region that was there before it. It stands in the flow in every state, never taken out of
 * it: over a list that is scrolled, Chrome keeps the rows in their place as it grows, and drops that
 * in a frame where a box comes into the flow or leaves it. Its caller leaves no gap beside it.
 */
export const LoadStatus = <M>(
  h: Html.H<M>,
  {
    onRetry,
    state,
    texts,
  }: {
    readonly onRetry: NoInfer<M>
    readonly state: 'failed' | 'loading' | 'quiet'
    readonly texts: { readonly failed: string; readonly loading: string; readonly retry: string }
  },
) => {
  // The first child in every state, so that it stays one node.
  const Said = h.p.attr('role', 'status').class('text-caption text-muted-foreground')

  return h.div.class('flex flex-col items-center', stateLooks[state]).children(
    ...Match.value(state).pipe(
      Match.when('failed', () => [
        Said.children(texts.failed),
        Button(h, { onPress: onRetry, size: 'sm', tone: 'outlined' }).children(
          Icon(h, 'rotateCw'),
          texts.retry,
        ),
      ]),
      Match.when('loading', () => [Said, Spinner(h, texts.loading)]),
      Match.when('quiet', () => [Said]),
      Match.exhaustive,
    ),
  )
}
