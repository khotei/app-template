import { Schema } from 'effect'
import { Html } from 'effect/ui/html'
import { ToasterRelay, ToastProvider } from 'effect/ui/kit'

import { IdentityText } from '@app-template/ui/identity/domain'
import { UserRecognition } from '@app-template/web/identity'
import { InlineAlert } from '@app-template/web/kit/card.view'
import { PageFrame } from '@app-template/web/kit/page-frame.view'
import { Spinner } from '@app-template/web/kit/spinner.view'
import { Toasts } from '@app-template/web/kit/toasts.view'

import { HomePage } from '#pages/home/home.page'
import { PagesRoute } from '#pages/pages.route'

/**
 * The page of the open route, held back until the api knows the user, and over it the notices posted
 * to the page's `Toaster`. What its features call is left open, for `app/` to close.
 */
export const Pages = Html.component({
  message: Schema.Never,
  model: Schema.Struct({}),
  name: 'Pages',
  props: Schema.Struct({ route: PagesRoute }),
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) => {
    const Page = PagesRoute.match(h.props.route, { Home: () => HomePage(h) })

    return ToastProvider(h, {
      view: (toastProvider) =>
        h.div.children(
          UserRecognition(h, {
            fallback: () =>
              PageFrame(h, {
                content: [
                  h.div.class('m-auto py-4').children(InlineAlert(h, IdentityText.notRecognised)),
                ],
              }),
            slots: {
              cookieNotKept: InlineAlert(
                h,
                `${IdentityText.cookieNotKept} Allow them for this site, then reload the page.`,
              ),
              notRecognised: InlineAlert(h, `${IdentityText.notRecognised} Try again in a minute.`),
              page: Page,
              recognising: Spinner(h, IdentityText.recognising),
            },
          }),
          ToasterRelay(h, {}),
          Toasts(h, toastProvider),
        ),
    })
  },
})
