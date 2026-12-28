import { Schema } from 'effect'
import { Component } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { ToasterRelay, ToastProvider } from 'effect/ui/kit'

import { Toasts } from '@app-template/web/kit/toasts.view'

import { HomePage } from '#app/pages/home.page'
import { WebRoute } from '#app/pages/web.route'
import { WebPlatformLayer } from '#app/platform/web-platform.layer'

/** The page of the open route, and over it the notices posted to the page's `Toaster`. */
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
          WebRoute.match(h.props.route, { Home: () => HomePage(h) }),
          ToasterRelay(h, {}),
          Toasts(h, toastProvider),
        ),
    }),
})

/** The page over the browser, which every feature on it reaches. */
export const WebPage = Component.provide(WebPageNoDeps, WebPlatformLayer)
