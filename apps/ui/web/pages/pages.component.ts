import { Schema } from 'effect'
import { Component, Head, Router, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { ToastProvider } from 'effect/ui/kit'

import { ApiClientListener } from '@app-template/ui-headless/api-client/logic'
import { InlineAlert } from '@app-template/ui-packages/web-kit/card.view'
import { CenteredPage } from '@app-template/ui-packages/web-kit/centered-page.view'
import { Toasts } from '@app-template/ui-packages/web-kit/toasts.view'

import { ApiClientNotifier, noticeId } from '#pages/api-client-notifier.component'
import { AppShell } from '#pages/app-shell.component'
import { ChatPage } from '#pages/chat/chat.page'
import { HomePage } from '#pages/home/home.page'
import { IdentityGate } from '#pages/identity-gate.component'
import { PagesRoute } from '#pages/pages.route'
import { appName } from '#pages/side-panel.view'
import { UserUnknownNotifier } from '#pages/user-unknown-notifier.component'

const PagesMessage = UiSchema.TaggedEnum({
  ChangedRoute: { route: PagesRoute },
  DismissedToast: { id: Schema.String },
})

/**
 * The page of the open route, held back until the api knows the user, and over it the page's
 * notices. What its features call is left open, for `app/` to close.
 */
export const Pages = Html.component({
  message: PagesMessage,
  model: Schema.Struct({ route: PagesRoute }),
  name: 'Pages',
  props: Schema.Struct({ route: PagesRoute }),
})
  .make({
    // The app's name is the title of a page with none of its own, and the end of any other's.
    head: () => [Head.title(appName), Head.titleTemplate((title) => `${title} · ${appName}`)],
    init: ($) => ({ route: $.props.route }),
    subscriptions: ({ model }) => [
      Router.subscription(PagesRoute, model.route, (route) => PagesMessage.ChangedRoute({ route })),
    ],
    update: {
      ChangedRoute: ($, { route }) => $.evolve({ route: () => route }),
      DismissedToast: ($, { id }) =>
        id === noticeId ? $.send(ApiClientListener, { _tag: 'RequestedClear' }) : $.model,
    },
    view: (h, { route }) => {
      const Page = PagesRoute.match(route, {
        Chat: ({ params }) => ChatPage(h, params),
        Home: () =>
          HomePage(h, {
            fallback: () => CenteredPage(h, InlineAlert(h, 'The page broke. Reload it.')),
          }),
      })

      return ToastProvider(h, {
        onEmit: ({ id }) => PagesMessage.DismissedToast({ id }),
        view: (toastProvider) =>
          h.div.children(
            AppShell(h, {
              props: { route },
              slots: {
                page: IdentityGate(h, { slots: { page: [Page, UserUnknownNotifier(h, {})] } }),
              },
            }),
            ApiClientNotifier(h, {}),
            Toasts(h, toastProvider),
          ),
      })
    },
  })
  .pipe(Component.provide([ApiClientListener]))
