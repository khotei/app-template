import { Option } from 'effect'
import type { Html } from 'effect/ui/html'

const toneLooks = {
  accent: 'bg-accent shadow-accent-glow motion-safe:animate-breathe',
  danger: 'bg-danger shadow-danger-glow',
} as const

/**
 * A state as a dot: an `accent` one is under way, a `danger` one failed. A screen reader says its
 * `label`, and passes over one that has none, as the words beside it say the state.
 */
export const StatusDot = <M>(
  h: Html.H<M>,
  { label, tone }: { readonly label: Option.Option<string>; readonly tone: keyof typeof toneLooks },
) =>
  h.span
    .attrs(
      Option.match(label, {
        onNone: () => ({ 'aria-hidden': 'true' }),
        onSome: (label) => ({ 'aria-label': label, role: 'img' }),
      }),
    )
    .class('size-1.5 shrink-0 rounded-full', toneLooks[tone])
