import type { Html } from 'effect/ui/html'

const toneLooks = {
  danger: 'text-danger',
  plain: 'text-foreground',
  quiet: 'text-subtle-foreground',
} as const

/** A word or two in small capitals, on one line, cut where they do not fit: a label, a state. */
export const Overline = <M>(
  h: Html.H<M>,
  { tone = 'plain' }: { readonly tone?: keyof typeof toneLooks } = {},
) => h.span.class('truncate font-mono text-overline uppercase', toneLooks[tone])
