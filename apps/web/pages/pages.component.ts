import { Schema } from 'effect'
import { Head, Router, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { ToastProvider } from 'effect/ui/kit'

import { CenteredPage, InlineAlert, Toasts } from '@app-template/ui/web-kit'

import { ApiFailureNotifier } from '#pages/api-failure-notifier.component'
import { AppShell } from '#pages/app-shell.component'
import { ChatPage } from '#pages/chat/chat.page'
import { HomePage } from '#pages/home/home.page'
import { IdentityGate } from '#pages/identity-gate.component'
import { PagesRoute } from '#pages/pages.route'
import { appName } from '#pages/side-panel.view'

const PagesMessage = UiSchema.TaggedEnum({ ChangedRoute: { route: PagesRoute } })

/**
 * The page of the open route, held back until the api knows the user, and over it the page's
 * notices. What its features call is left open, for `app/` to close.
 */
export const Pages = Html.component({
  message: PagesMessage,
  model: Schema.Struct({ route: PagesRoute }),
  name: 'Pages',
  props: Schema.Struct({ route: PagesRoute }),
}).make({
  // The app's name is the title of a page with none of its own, and the end of any other's.
  head: () => [Head.title(appName), Head.titleTemplate((title) => `${title} · ${appName}`)],
  init: ($) => ({ route: $.props.route }),
  subscriptions: ({ model }) => [
    Router.subscription(PagesRoute, model.route, (route) => PagesMessage.ChangedRoute({ route })),
  ],
  update: {
    ChangedRoute: ($, { route }) => $.evolve({ route: () => route }),
  },
  view: (h, { route }) => {
    const Page = PagesRoute.match(route, {
      Chat: ({ params }) => ChatPage(h, params),
      Home: () =>
        HomePage(h, {
          fallback: () => CenteredPage(h).children(InlineAlert(h, 'The page broke. Reload it.')),
        }),
    })

    return ToastProvider(h, {
      view: (toastProvider) =>
        h.div.children(
          AppShell(h, {
            props: { route },
            slots: {
              page: IdentityGate(h, { slots: { page: [Page, ApiFailureNotifier(h, {})] } }),
            },
          }),
          // On a phone under the shell's header, whose button they would cover.
          Toasts(h, toastProvider).class(
            'top-20 right-6 bottom-auto left-6 max-w-96 sm:left-auto md:top-6',
          ),
        ),
    })
  },
})
