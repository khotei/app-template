import { Schema } from 'effect'
import { Html } from 'effect/ui/html'
import { ToasterRelay, ToastProvider } from 'effect/ui/kit'

import { Toasts } from '@app-template/web/kit/toasts.view'

import { HomePage } from '#pages/home.page'
import { WebRoute } from '#pages/web.route'

/**
 * The page of the open route, and over it the notices posted to the page's `Toaster`. What its
 * features call is left open, for `app/` to close.
 */
export const PagesContainer = Html.component({
  message: Schema.Never,
  model: Schema.Struct({}),
  name: 'PagesContainer',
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
