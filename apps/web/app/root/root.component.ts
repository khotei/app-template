import { Schema } from 'effect'
import { Component, Head, Router, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { ToastProvider } from 'effect/ui/kit'

import { CenteredPage, InlineAlert, Toasts } from '@app-template/ui/web-kit'

import { ApiFailureNotifier } from '#api-failure'
import { RootLayer } from '#app/root/root.layer'
import { IdentityGate } from '#features/identity'
import { chatLayout, ChatPage } from '#pages/chat/chat.page'
import { homeLayout, HomePage } from '#pages/home/home.page'
import { PagesLayout } from '#pages/layout/pages-layout.component'
import { appName } from '#pages/layout/side-panel.view'
import { PagesRoute } from '#pages/pages.route'

const RootMessage = UiSchema.TaggedEnum({ ChangedRoute: { route: PagesRoute } })

/**
 * The web, from the outside in: the notices, the layout, the gate that holds the page back until the
 * api knows the user, and the page of the open route.
 */
export const RootNoDeps = Html.component({
  message: RootMessage,
  model: Schema.Struct({ route: PagesRoute }),
  name: 'Root',
  props: Schema.Struct({ route: PagesRoute }),
}).make({
  // The app's name is the title of a page with none of its own, and the end of any other's.
  head: () => [Head.title(appName), Head.titleTemplate((title) => `${title} · ${appName}`)],
  init: ($) => ({ route: $.props.route }),
  subscriptions: ({ model }) => [
    Router.subscription(PagesRoute, model.route, (route) => RootMessage.ChangedRoute({ route })),
  ],
  update: {
    ChangedRoute: ($, { route }) => $.evolve({ route: () => route }),
  },
  view: (h, { route }) => {
    const { layout, Page } = PagesRoute.match(route, {
      Chat: ({ params }) => ({ Page: ChatPage(h, params), layout: chatLayout }),
      Home: () => ({
        Page: HomePage(h, {
          fallback: () => CenteredPage(h).children(InlineAlert(h, 'The page broke. Reload it.')),
        }),
        layout: homeLayout,
      }),
    })

    return ToastProvider(h, {
      view: (toastProvider) =>
        h.div.children(
          PagesLayout(h, {
            props: { ...layout, path: PagesRoute.printPath(route) },
            slots: {
              page: IdentityGate(h, { slots: { page: [Page, ApiFailureNotifier(h, {})] } }),
            },
          }),
          // On a phone under the layout's header, whose button they would cover.
          Toasts(h, toastProvider).class(
            'top-20 right-6 bottom-auto left-6 max-w-96 sm:left-auto md:top-6',
          ),
        ),
    })
  },
})

/** The root over all it calls, which the browser's entry and the server's both draw. */
export const Root = Component.provide(RootNoDeps, RootLayer)
