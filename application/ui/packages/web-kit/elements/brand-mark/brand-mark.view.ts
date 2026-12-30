import type { Html } from 'effect/ui/html'

import { Icon } from '#web-kit/elements/icon/icon.view'

/** The app's sign on its tile. A screen reader passes it over: the app's name stands beside it. */
export const BrandMark = <M>(h: Html.H<M>) =>
  h.span
    .class(
      'flex size-9 shrink-0 items-center justify-center rounded-md bg-linear-to-b from-card-hover to-well shadow-raised',
    )
    .children(Icon(h, 'brand', { size: 'lg' }))
