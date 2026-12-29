import { Number as Num, Schema } from 'effect'
import { Component, Router, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { ToastProvider } from 'effect/ui/kit'

import { Button } from '@app-template/ui-packages/web-kit/button.view'
import { InlineAlert } from '@app-template/ui-packages/web-kit/card.view'
import { Icon } from '@app-template/ui-packages/web-kit/icon.view'
import { Spinner } from '@app-template/ui-packages/web-kit/spinner.view'
import { Toasts } from '@app-template/ui-packages/web-kit/toasts.view'
import { ApiClientListener } from '@app-template/ui/api-client/logic'
import { IdentityText } from '@app-template/ui/identity/domain'

import { UserRecognition } from '#identity'
import { ApiClientNotifier, noticeId } from '#pages/api-client-notifier.component'
import { CenteredPage } from '#pages/centered-page.view'
import { ChatPage } from '#pages/chat/chat.page'
import { HomePage } from '#pages/home/home.page'
import { PagesRoute } from '#pages/pages.route'
import { UserUnknownNotifier } from '#pages/user-unknown-notifier.component'

const PagesMessage = UiSchema.TaggedEnum({
  ChangedRoute: { route: PagesRoute },
  ClickedTryAgain: {},
  DismissedToast: { id: Schema.String },
})

/**
 * The page of the open route, held back until the api knows the user, and over it the page's
 * notices. What its features call is left open, for `app/` to close.
 */
export const Pages = Html.component({
  message: PagesMessage,
  model: Schema.Struct({ recognitionAttempt: Schema.Int, route: PagesRoute }),
  name: 'Pages',
  props: Schema.Struct({ route: PagesRoute }),
})
  .make({
    init: ($) => ({ recognitionAttempt: 1, route: $.props.route }),
    subscriptions: ({ model }) => [
      Router.subscription(PagesRoute, model.route, (route) => PagesMessage.ChangedRoute({ route })),
    ],
    update: {
      ChangedRoute: ($, { route }) => $.evolve({ route: () => route }),
      ClickedTryAgain: ($) => $.evolve({ recognitionAttempt: Num.increment }),
      DismissedToast: ($, { id }) =>
        id === noticeId ? $.send(ApiClientListener, { _tag: 'RequestedClear' }) : $.model,
    },
    view: (h, { recognitionAttempt, route }) => {
      const Page = PagesRoute.match(route, {
        Chat: ({ params }) => ChatPage(h, params),
        Home: () =>
          HomePage(h, {
            fallback: () => CenteredPage(h, InlineAlert(h, 'The page broke. Reload it.')),
          }),
      })
      const NotRecognised = CenteredPage(
        h,
        InlineAlert(h, `${IdentityText.notRecognised} Try again in a minute.`),
        Button(h, { tone: 'primary' })
          .on('click', PagesMessage.ClickedTryAgain())
          .children(Icon(h, 'rotateCw'), 'Try again'),
      )

      return ToastProvider(h, {
        onEmit: ({ id }) => PagesMessage.DismissedToast({ id }),
        view: (toastProvider) =>
          h.div.children(
            UserRecognition(h, {
              fallback: () => NotRecognised,
              key: String(recognitionAttempt),
              slots: {
                cookieNotKept: CenteredPage(
                  h,
                  InlineAlert(
                    h,
                    `${IdentityText.cookieNotKept} Allow them for this site, then reload the page.`,
                  ),
                ),
                notRecognised: NotRecognised,
                recognised: [Page, UserUnknownNotifier(h, {})],
                recognising: CenteredPage(h, Spinner(h, IdentityText.recognising)),
              } satisfies Record<Component.Slots<typeof UserRecognition>, unknown>,
            }),
            ApiClientNotifier(h, {}),
            Toasts(h, toastProvider),
          ),
      })
    },
  })
  .pipe(Component.provide([ApiClientListener]))
