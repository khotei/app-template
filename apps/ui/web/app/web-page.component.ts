import { Schema } from 'effect'
import { Component } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { ToasterRelay, ToastProvider } from 'effect/ui/kit'

import { HealthText } from '@app-template/ui/health/domain'

import { WebPlatformLayer } from '#web/app/web-platform.layer'
import { WebRoute } from '#web/app/web-route'
import { HealthPanel } from '#web/features/health/health-panel.component'
import { InlineAlert } from '#web/shared/card.view'
import { PageFrame } from '#web/shared/page-frame.view'
import { Toasts } from '#web/shared/toasts.view'

/**
 * The page: the health panel, which the server renders as still checking, or an alert in its place
 * once a bug breaks it; over it, the notices posted to the page's `Toaster`.
 */
export const WebPageNoDeps = Html.component({
  message: Schema.Never,
  model: Schema.Struct({}),
  name: 'WebPage',
  props: Schema.Struct({ route: WebRoute }),
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    ToastProvider(h, {
      view: (toastProvider) =>
        h.div.children(
          PageFrame(h, {
            content: [
              h.div
                .class('m-auto py-4')
                .children(HealthPanel(h, { fallback: () => InlineAlert(h, HealthText.broken) })),
            ],
          }),
          ToasterRelay(h, {}),
          Toasts(h, toastProvider),
        ),
    }),
})

/** The page over the browser, which every feature on it reaches. */
export const WebPage = Component.provide(WebPageNoDeps, WebPlatformLayer)
