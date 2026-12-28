import { Schema } from 'effect'
import { Component, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { ToastProvider } from 'effect/ui/kit'

import { ApiClientListener } from '@app-template/ui/api-client/logic'
import { Toasts } from '@app-template/web/kit/toasts.view'

import { ApiClientNotifier, noticeId } from '#pages/api-client-notifier.component'
import { HomePage } from '#pages/home/home.page'
import { PagesRoute } from '#pages/pages.route'

const PagesMessage = UiSchema.TaggedEnum({ DismissedToast: { id: Schema.String } })

/**
 * The page of the open route, and over it the page's notices. What its features call is left open,
 * for `app/` to close.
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
    view: (h) =>
      ToastProvider(h, {
        onEmit: ({ id }) => PagesMessage.DismissedToast({ id }),
        view: (toastProvider) =>
          h.div.children(
            PagesRoute.match(h.props.route, { Home: () => HomePage(h) }),
            ApiClientNotifier(h, {}),
            Toasts(h, toastProvider),
          ),
      }),
  })
  .pipe(Component.provide([ApiClientListener]))
