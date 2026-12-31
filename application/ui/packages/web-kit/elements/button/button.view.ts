import type { Html } from 'effect/ui/html'
import { Button as KitButton, type ButtonProps } from 'effect/ui/kit'

import { Icon, type IconName } from '#web-kit/elements/icon/icon.view'

const buttonLook =
  'flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-transparent text-label whitespace-nowrap motion-safe:transition motion-safe:duration-120 motion-safe:not-data-disabled:active:translate-y-px motion-safe:not-data-disabled:active:scale-97 data-disabled:cursor-not-allowed data-disabled:border-border-strong data-disabled:text-subtle-foreground'

const toneLooks = {
  lit: 'not-data-disabled:not-forced-colors:border-0 not-data-disabled:bg-foreground/5 not-data-disabled:text-muted-foreground not-data-disabled:shadow-rim not-data-disabled:hover:bg-foreground/10 not-data-disabled:hover:text-foreground not-data-disabled:active:text-foreground not-data-disabled:active:shadow-well',
  outlined:
    'not-data-disabled:border-border not-data-disabled:text-muted-foreground not-data-disabled:hover:bg-card-hover not-data-disabled:hover:text-foreground not-data-disabled:active:text-foreground not-data-disabled:active:shadow-well',
  primary:
    'font-semibold not-data-disabled:metal not-data-disabled:text-on-primary not-data-disabled:shadow-primary not-data-disabled:inset-ring-2 not-data-disabled:inset-ring-well not-data-disabled:hover:shadow-primary-hover motion-safe:not-data-disabled:focus-visible:animate-metal-turn not-data-disabled:active:shadow-none not-data-disabled:active:brightness-85',
  quiet:
    'not-data-disabled:not-forced-colors:border-0 not-data-disabled:text-muted-foreground not-data-disabled:hover:bg-foreground/5 not-data-disabled:hover:text-foreground not-data-disabled:hover:shadow-rim not-data-disabled:active:text-foreground not-data-disabled:active:shadow-well',
  solid:
    'not-data-disabled:not-forced-colors:border-0 not-data-disabled:text-muted-foreground not-data-disabled:hover:bg-card-hover not-data-disabled:hover:text-foreground not-data-disabled:active:text-foreground not-data-disabled:active:shadow-well',
} as const

/** A button with an icon at its start has less room before it, as the icon has air of its own. */
const plainSizeLooks = {
  md: 'h-11 px-4 has-[>svg:first-child]:pl-3',
  sm: 'h-11 px-3 md:h-10',
} as const

const sizeLooks = {
  lit: plainSizeLooks,
  outlined: plainSizeLooks,
  // Its room is counted from its rim.
  primary: { md: 'h-11 px-4.5', sm: 'h-11 px-3.5 md:h-10' },
  quiet: plainSizeLooks,
  solid: plainSizeLooks,
} as const

const iconStrokes = {
  lit: 'thin',
  outlined: 'thin',
  primary: 'regular',
  quiet: 'thin',
  solid: 'thin',
} as const

type Tone = keyof typeof toneLooks

type ButtonOptions<M> = ButtonProps & {
  readonly onPress?: M | undefined
  readonly tone?: Tone
}

type IconOptions = { readonly icon: IconName; readonly label: string; readonly tone: Tone }

const RoundButton = <M>(
  h: Html.H<M>,
  sizeLook: string,
  { onPress, tone, ...props }: ButtonOptions<NoInfer<M>> & { readonly tone: Tone },
) => KitButton(h, { onPress, props }).class(buttonLook, sizeLook, toneLooks[tone])

/**
 * A round button: a `quiet` one stands back on glass, a `solid` one on a solid ground, an `outlined`
 * one stands on its own, a `lit` one shows its shape at rest where it has no text beside it, a
 * `primary` one is the act of its place, and stands back only while it is off. One that shows an icon
 * alone is an `IconButton`, which asks for its name. A part that is a button takes either whole,
 * `toastProvider.close({ element })`; where that part is off, the button is told so too, as its own
 * `disabled` replaces the part's.
 */
export const Button = <M>(
  h: Html.H<M>,
  {
    size = 'md',
    tone = 'quiet',
    ...options
  }: ButtonOptions<NoInfer<M>> & { readonly size?: keyof typeof plainSizeLooks } = {},
) => RoundButton(h, sizeLooks[tone][size], { ...options, tone })

/** A button that shows an icon alone; `label` is the name a screen reader says. */
export const IconButton = <M>(
  h: Html.H<M>,
  { icon, label, ...options }: ButtonOptions<NoInfer<M>> & IconOptions,
) =>
  RoundButton(h, 'size-11', options)
    .attr('aria-label', label)
    .children(Icon(h, icon, { size: 'xl', stroke: iconStrokes[options.tone] }))

/** A link that looks as an `IconButton` does. */
export const IconLink = <M>(
  h: Html.H<M>,
  { href, icon, label, tone }: IconOptions & { readonly href: string },
) =>
  h.a
    .attrs({ 'aria-label': label, href })
    .class(buttonLook, 'size-11', toneLooks[tone])
    .children(Icon(h, icon, { size: 'xl', stroke: iconStrokes[tone] }))
