import { Schema } from 'effect'
import { Component, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { ToastProvider } from 'effect/ui/kit'

import { ApiClientListener } from '@app-template/ui/api-client/logic'
import { Toasts } from '@app-template/web/kit/toasts.view'

import { ApiClientNotifier, noticeId } from '#pages/api-client-notifier.component'
import { HomePage } from '#pages/home/home.page'
import { IdentityGate } from '#pages/identity-gate.component'
import { PagesRoute } from '#pages/pages.route'

const PagesMessage = UiSchema.TaggedEnum({ DismissedToast: { id: Schema.String } })

/**
 * The page of the open route, held back until the api knows the user, and over it the page's
 * notices. What its features call is left open, for `app/` to close.
 */
export const Pages = Html.component({
  message: PagesMessage,
  model: Schema.Struct({}),
  name: 'Pages',
  props: Schema.Struct({ route: PagesRoute }),
})
  .make({
    init: () => ({}),
    update: {
      DismissedToast: ($, { id }) =>
        id === noticeId ? $.send(ApiClientListener, { _tag: 'RequestedClear' }) : $.model,
    },
    view: (h) => {
      const Page = PagesRoute.match(h.props.route, { Home: () => HomePage(h) })

      return ToastProvider(h, {
        onEmit: ({ id }) => PagesMessage.DismissedToast({ id }),
        view: (toastProvider) =>
          h.div.children(
            IdentityGate(h, { slots: { page: Page } }),
            ApiClientNotifier(h, {}),
            Toasts(h, toastProvider),
          ),
      })
    },
  })
  .pipe(Component.provide([ApiClientListener]))
