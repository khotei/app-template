import { Schema } from 'effect'
import { Html } from 'effect/ui/html'
import { ToasterRelay, ToastProvider } from 'effect/ui/kit'

import { UserRecognition } from '@app-template/web/identity'
import { Toasts } from '@app-template/web/kit/toasts.view'

import { HomePage } from '#pages/home/home.page'
import { PagesRoute } from '#pages/pages.route'

/**
 * The page of the open route, and over it the notices posted to the page's `Toaster`. What its
 * features call is left open, for `app/` to close.
 */
export const Pages = Html.component({
  message: Schema.Never,
  model: Schema.Struct({}),
  name: 'Pages',
  props: Schema.Struct({ route: PagesRoute }),
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    ToastProvider(h, {
      view: (toastProvider) =>
        h.div.children(
          PagesRoute.match(h.props.route, { Home: () => HomePage(h) }),
          UserRecognition(h, {}),
          ToasterRelay(h, {}),
          Toasts(h, toastProvider),
        ),
    }),
})
