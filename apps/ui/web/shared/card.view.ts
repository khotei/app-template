import type { Html } from 'effect/ui/html'

/** The raised surface of a notice and a toast. */
export const Card = <M>(h: Html.H<M>) =>
  h.div.class('rounded-lg border border-border bg-card px-4 py-3 shadow-edge')

/** What went wrong, in one line, where it did. */
export const Notice = <M>(h: Html.H<M>, text: string) =>
  Card(h).attr('role', 'alert').children(h.p.class('text-label').children(text))
