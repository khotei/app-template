import { Layer, Schema } from 'effect'
import { Component } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { Toaster, ToasterRelay, ToastProvider } from 'effect/ui/kit'

import { healthBrokenText } from '@app-template/frontend/health'

import { WebRoute } from '#web/app/web-route'
import { HealthPanel } from '#web/features/health/health-panel'
import { ApiHttpClientLayer } from '#web/shared/api-http-client.layer'

/** The id of the element the page is rendered into and hydrated in. */
export const rootId = 'root'

/** The id `HtmlServer.document` gives the `<script>` holding the state the browser hydrates from. */
export const stateId = 'state'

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
        h.div(
          HealthPanel(h, { fallback: () => h.p.attr('role', 'alert').children(healthBrokenText) }),
          ToasterRelay(h, {}),
          toastProvider
            .viewport(h.div.class('toasts'))
            .children(
              toastProvider.toasts.map((toast) =>
                toastProvider
                  .root({ element: h.div.class('toast'), toast })
                  .children(
                    toastProvider.title({ element: h.strong, toast }).children(toast.title),
                    toastProvider.close({ element: h.button, toast }).children('Dismiss'),
                  ),
              ),
            ),
        ),
    }),
})

/** The page over the one `HttpClient` its api's clients share, which holds whether the api is lost. */
export const WebPage = Component.provide(
  WebPageNoDeps,
  ApiHttpClientLayer.pipe(Layer.provideMerge(Toaster.layer)),
)
