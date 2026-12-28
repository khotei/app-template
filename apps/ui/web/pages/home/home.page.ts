import type { Html } from 'effect/ui/html'

import { HealthText } from '@app-template/ui/health/domain'
import { HealthPanel } from '@app-template/web/health'
import { InlineAlert } from '@app-template/web/kit/card.view'
import { PageFrame } from '@app-template/web/kit/page-frame.view'

/**
 * `/`: the health panel, which the server renders as still checking, or an alert in its place once
 * a bug breaks it.
 */
export const HomePage = <M>(h: Html.H<M>) =>
  PageFrame(h, {
    content: [
      h.div
        .class('m-auto py-4')
        .children(HealthPanel(h, { fallback: () => InlineAlert(h, HealthText.broken) })),
    ],
  })
