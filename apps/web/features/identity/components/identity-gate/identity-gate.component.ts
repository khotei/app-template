import { Schema } from 'effect'
import { Command, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { IdentityText, RecogniseIdentity } from '@app-template/ui/identity'
import { Button, CenteredPage, Icon, InlineAlert, Spinner } from '@app-template/ui/web-kit'

import { IdentityRecognition } from '#identity'

const IdentityGateMessage = UiSchema.TaggedEnum({ ClickedTryAgain: {} })

/** The user had the api asked again. */
const IdentityGateEvent = UiSchema.TaggedEnum({ AskedAgain: {} })

const AskAgain = Command.make('AskAgain', {}, () => RecogniseIdentity.invalidate())

/**
 * Holds the `page` slot back until the api knows the user, and says meanwhile what the page waits
 * for. An api that failed can be asked again; a browser that blocks its cookies the user alone mends.
 * Its parent draws it under a new `key` at each `AskedAgain`, and what else reads the recognition:
 * what a defect broke is drawn again by that alone.
 */
export const IdentityGate = Html.component({
  events: IdentityGateEvent,
  message: IdentityGateMessage,
  model: Schema.Struct({}),
  name: 'IdentityGate',
  slots: ['page'],
}).make({
  init: () => ({}),
  update: {
    ClickedTryAgain: ($) =>
      $.run(AskAgain.make().pipe(Command.asNoop)).emit(IdentityGateEvent.AskedAgain()),
  },
  view: (h) => {
    const Loading = CenteredPage(h).children(Spinner(h, IdentityText.loading))
    const ApiFailed = CenteredPage(h)
      .class('gap-2')
      .children(
        InlineAlert(h, `${IdentityText.apiFailed} Try again in a minute.`),
        Button(h, { onPress: IdentityGateMessage.ClickedTryAgain(), tone: 'primary' }).children(
          Icon(h, 'rotateCw'),
          'Try again',
        ),
      )
    const UserUnknown = CenteredPage(h).children(
      InlineAlert(
        h,
        `${IdentityText.cookieBlocked} Allow them for this site, then reload the page.`,
      ),
    )

    return IdentityRecognition(h, {
      fallback: () => ApiFailed,
      slots: {
        apiFailed: ApiFailed,
        loading: Loading,
        succeeded: h.slots.page,
        userUnknown: UserUnknown,
      },
    })
  },
})
