import { Number as Num, Schema } from 'effect'
import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { IdentityText } from '@app-template/ui/headless/identity'
import { Button, CenteredPage, Icon, InlineAlert, Spinner } from '@app-template/ui/web-kit'

import { IdentityRecognition } from '#identity'

const IdentityGateMessage = UiSchema.TaggedEnum({ ClickedTryAgain: {} })

/**
 * Holds the `page` slot back until the api knows the user, and says meanwhile what the page waits
 * for. An api that failed can be asked again; a browser that blocks its cookies the user alone mends.
 */
export const IdentityGate = Html.component({
  message: IdentityGateMessage,
  model: Schema.Struct({ attempt: Schema.Int }),
  name: 'IdentityGate',
  slots: ['page'],
}).make({
  init: () => ({ attempt: 1 }),
  update: { ClickedTryAgain: ($) => $.evolve({ attempt: Num.increment }) },
  view: (h, { attempt }) => {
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
      key: String(attempt),
      slots: {
        apiFailed: ApiFailed,
        loading: Loading,
        succeeded: h.slots.page,
        userUnknown: UserUnknown,
      },
    })
  },
})
