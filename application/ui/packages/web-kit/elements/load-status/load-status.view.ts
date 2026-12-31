import { Match } from 'effect'
import type { Html } from 'effect/ui/html'

import { Button } from '#web-kit/elements/button/button.view'
import { Icon } from '#web-kit/elements/icon/icon.view'
import { Spinner } from '#web-kit/elements/spinner/spinner.view'

/**
 * How a read goes, beside what it reads: a spinner, or that it failed, with the button that reads
 * again. It is drawn at `quiet` too, where it takes no room, as a screen reader hears a failure only
 * from a region that was there before it.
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
  const Said = h.p.attr('role', 'status').class('text-caption text-muted-foreground empty:absolute')

  return h.div.class('flex flex-col items-center gap-2 has-[>:only-child:empty]:absolute').children(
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
