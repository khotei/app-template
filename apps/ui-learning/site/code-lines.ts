import { Array as Arr } from 'effect'
import type { Html } from 'effect/ui/html'

import type { CodeLines } from '#ui-learning/site/lesson-files'

/** The lines of a `pre`, each piece in its colour. */
export const Lines = <M>(h: Html.H<M>, lines: CodeLines) =>
  Arr.map(lines, (tokens) =>
    h.span.children(
      Arr.map(tokens, ({ color, text }) => h.span.style({ color }).children(text)),
      '\n',
    ),
  )
