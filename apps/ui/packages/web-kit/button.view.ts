import type { Html } from 'effect/ui/html'
import { Button as KitButton, type ButtonProps } from 'effect/ui/kit'

const toneLooks = {
  primary:
    'bg-primary text-on-primary shadow-primary not-data-disabled:hover:shadow-primary-hover data-disabled:bg-transparent data-disabled:text-subtle-foreground data-disabled:shadow-none',
  quiet:
    'text-muted-foreground not-data-disabled:hover:bg-card-hover not-data-disabled:hover:text-foreground',
} as const

/**
 * A round button: a `quiet` one stands back from what it is beside, a `primary` one is the act of its
 * place, and stands back only while it is off.
 */
export const Button = <M>(
  h: Html.H<M>,
  { tone = 'quiet', ...props }: ButtonProps & { readonly tone?: keyof typeof toneLooks } = {},
) =>
  KitButton(h, { props }).class(
    'flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-transparent px-4 text-label whitespace-nowrap not-data-disabled:active:translate-y-px not-data-disabled:active:scale-97 data-disabled:cursor-default',
    toneLooks[tone],
  )
