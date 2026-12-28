import { Schema } from 'effect'
import { Component } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { ToastProvider } from 'effect/ui/kit'

import { Toasts } from '@app-template/web/kit/toasts.view'

import { ApiClientListener } from '#pages/api-client-listener.component'
import { ApiClientNotifier } from '#pages/api-client-notifier.component'
import { HomePage } from '#pages/home/home.page'
import { PagesRoute } from '#pages/pages.route'

/**
 * The page of the open route, and over it the page's notices. What its features call is left open,
 * for `app/` to close.
 */
export const Pages = Html.component({
  message: Schema.Never,
  model: Schema.Struct({}),
  name: 'Pages',
  props: Schema.Struct({ route: PagesRoute }),
})
  .make({
    init: () => ({}),
    update: ($) => $.model,
    view: (h) =>
      ToastProvider(h, {
        view: (toastProvider) =>
          h.div.children(
            PagesRoute.match(h.props.route, { Home: () => HomePage(h) }),
            ApiClientNotifier(h, {}),
            Toasts(h, toastProvider),
          ),
      }),
  })
  .pipe(Component.provide([ApiClientListener]))
