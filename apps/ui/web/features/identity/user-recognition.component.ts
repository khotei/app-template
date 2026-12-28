import { Component } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { IdentityText } from '@app-template/ui/identity/domain'
import {
  AuthenticateUser,
  UserRecognitionLogic,
  UserRecognitionState,
} from '@app-template/ui/identity/logic'
import { Button } from '@app-template/web/kit/button.view'
import { InlineAlert } from '@app-template/web/kit/card.view'
import { PageFrame } from '@app-template/web/kit/page-frame.view'
import { Spinner } from '@app-template/web/kit/spinner.view'

/** The page in its slot once the api knows the user; a spinner until then, or what went wrong. */
export const UserRecognitionNoDeps = Html.component(UserRecognitionLogic).make({
  view: (h, { state }) =>
    UserRecognitionState.match(state, {
      CookieNotKept: () =>
        PageFrame(h, {
          content: [
            h.div
              .class('m-auto py-4')
              .children(
                InlineAlert(
                  h,
                  `${IdentityText.cookieNotKept} Allow them for this site, then reload the page.`,
                ),
              ),
          ],
        }),
      NotRecognised: () =>
        PageFrame(h, {
          content: [
            h.div
              .class('m-auto flex flex-col items-center gap-2 py-4')
              .children(
                InlineAlert(h, `${IdentityText.notRecognised} Try again in a minute.`),
                Button(h).on('click', { _tag: 'RequestedRetry' }).children('Try again'),
              ),
          ],
        }),
      Recognised: () => h.slots.page,
      Recognising: () =>
        PageFrame(h, {
          content: [h.div.class('m-auto').children(Spinner(h, IdentityText.recognising))],
        }),
    }),
})

/** The user recognised by the browser only: a server that renders the page has no user. */
export const UserRecognition = Component.provide(UserRecognitionNoDeps, AuthenticateUser.layer, {
  server: false,
})
