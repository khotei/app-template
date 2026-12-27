import { Array as Arr } from 'effect'
import type { Html } from 'effect/ui/html'

import type { CodeLines } from '#ui-learning/site/lesson-files'

interface LinesOptions {
  /** The index of the line that a sentence speaks of, which is marked. */
  readonly cited?: number
}

/** The lines of a `pre`, each a box of its own, its pieces in their colours. */
export const Lines = <M>(h: Html.H<M>, lines: CodeLines, { cited }: LinesOptions = {}) =>
  Arr.map(lines, (tokens, index) =>
    h.span
      .class('code-line')
      .attr('data-cited', index === cited ? '' : undefined)
      .children(
        Arr.map(tokens, ({ color, text }) => h.span.style({ color }).children(text)),
        '\n',
      ),
  )
