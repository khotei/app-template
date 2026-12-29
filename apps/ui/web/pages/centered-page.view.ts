import type { View } from 'effect/ui'
import type { Html } from 'effect/ui/html'

import { PageFrame } from '@app-template/ui-packages/web-kit/page-frame.view'

/** A page with nothing but `children` in its middle: an alert, or a spinner. */
export const CenteredPage = <M, C extends View.Children<M>>(h: Html.H<M>, ...children: C) =>
  PageFrame(h, {
    content: [h.div.class('m-auto flex flex-col items-center gap-2 py-4').children(...children)],
  })
