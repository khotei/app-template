// Lesson 4 teaches the function that returns markup.
import { Array as Arr } from 'effect'
import type { Html } from 'effect/ui/html'

import type { CodeLines } from '#ui-learning/site/lesson-files'

interface LinesOptions {
  /** What each line's `id` begins with, before its number. Without it a line has none. */
  readonly anchor?: string
  /** The index of the line that a sentence speaks of, which is marked. */
  readonly marked?: number
}

/** The lines of a `pre`, each a box of its own, its pieces in their colours. */
export const Lines = <M>(h: Html.H<M>, lines: CodeLines, { anchor, marked }: LinesOptions = {}) =>
  Arr.map(lines, (tokens, index) =>
    h.span
      .class('code-line')
      .attrs({
        'data-cited': index === marked ? '' : undefined,
        id: anchor === undefined ? undefined : `${anchor}${index + 1}`,
      })
      .children(
        Arr.map(tokens, ({ color, text }) => h.span.style({ color }).children(text)),
        '\n',
      ),
  )
