import type { Html } from 'effect/ui/html'
import { Button as KitButton, type ButtonProps } from 'effect/ui/kit'

import { Icon, type IconName } from '#web-kit/icon.view'

const buttonLook =
  'flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-transparent text-label whitespace-nowrap motion-safe:transition motion-safe:duration-120 motion-safe:not-data-disabled:active:translate-y-px motion-safe:not-data-disabled:active:scale-97 data-disabled:cursor-not-allowed data-disabled:border-border-strong data-disabled:text-subtle-foreground'

const shapeLooks = { icon: 'w-11', text: 'px-4' } as const

const toneLooks = {
  primary:
    'font-semibold not-data-disabled:metal not-data-disabled:text-on-primary not-data-disabled:shadow-primary not-data-disabled:inset-ring-2 not-data-disabled:inset-ring-well not-data-disabled:hover:shadow-primary-hover motion-safe:not-data-disabled:focus-visible:animate-metal-turn not-data-disabled:active:shadow-none not-data-disabled:active:brightness-85',
  quiet:
    'not-data-disabled:text-muted-foreground not-data-disabled:hover:bg-foreground/5 not-data-disabled:hover:text-foreground not-data-disabled:hover:shadow-rim not-data-disabled:active:text-foreground not-data-disabled:active:shadow-well',
} as const

type ButtonOptions = ButtonProps & {
  readonly shape?: keyof typeof shapeLooks
  readonly tone?: keyof typeof toneLooks
}

/**
 * A round button: a `quiet` one stands back from what it is beside, a `primary` one is the act of its
 * place, and stands back only while it is off. One that shows an icon alone is an `IconButton`, which
 * asks for its name.
 */
export const Button = <M>(
  h: Html.H<M>,
  { shape = 'text', tone = 'quiet', ...props }: ButtonOptions = {},
) => KitButton(h, { props }).class(buttonLook, shapeLooks[shape], toneLooks[tone])

/** A `Button` that shows an icon alone; `label` is the name a screen reader says. */
export const IconButton = <M>(
  h: Html.H<M>,
  {
    icon,
    label,
    ...options
  }: Omit<ButtonOptions, 'shape'> & { readonly icon: IconName; readonly label: string },
) =>
  Button(h, { ...options, shape: 'icon' })
    .attr('aria-label', label)
    .children(Icon(h, icon, { size: 'lg' }))
