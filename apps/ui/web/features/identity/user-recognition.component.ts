import { Component } from 'effect/ui'
import { Html } from 'effect/ui/html'

import {
  AuthenticateUser,
  UserRecognitionLogic,
  UserRecognitionState,
} from '@app-template/ui/identity/logic'
import { Button } from '@app-template/web/kit/button.view'
import { PageFrame } from '@app-template/web/kit/page-frame.view'

/**
 * The page in its slot once the api knows the user; until then the slot of the state it is in, with
 * another try under a user not recognised.
 */
export const UserRecognitionNoDeps = Html.component(UserRecognitionLogic).make({
  view: (h, { state }) => {
    const Notice = h.div.class('m-auto flex flex-col items-center gap-2 py-4')

    return UserRecognitionState.match(state, {
      CookieNotKept: () => PageFrame(h, { content: [Notice.children(h.slots.cookieNotKept)] }),
      NotRecognised: () =>
        PageFrame(h, {
          content: [
            Notice.children(
              h.slots.notRecognised,
              Button(h).on('click', { _tag: 'RequestedRetry' }).children('Try again'),
            ),
          ],
        }),
      Recognised: () => h.slots.page,
      Recognising: () => PageFrame(h, { content: [Notice.children(h.slots.recognising)] }),
    })
  },
})

/** The user recognised by the browser only: a server that renders the page has no user. */
export const UserRecognition = Component.provide(UserRecognitionNoDeps, AuthenticateUser.layer, {
  server: false,
})
