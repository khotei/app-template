import type { Html } from 'effect/ui/html'

import { PageFrame } from '#web-kit/elements/page-frame/page-frame.view'

/** A page with nothing but its caller's children in its middle: an alert, or a spinner. */
export const CenteredPage = <M>(h: Html.H<M>) =>
  h.div
    .class('m-auto flex flex-col items-center py-4')
    .forward((middle) => PageFrame(h, { content: [middle] }))
