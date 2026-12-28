import type { Html } from 'effect/ui/html'
import { Button as KitButton } from 'effect/ui/kit'

/** A round button that stands back from what it is beside. */
export const Button = <M>(h: Html.H<M>) =>
  KitButton(h, {}).class(
    'flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-transparent px-4 text-label whitespace-nowrap text-muted-foreground not-data-disabled:hover:bg-card-hover not-data-disabled:hover:text-foreground active:translate-y-px active:scale-97',
  )
