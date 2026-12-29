import { Number as Num, Schema } from 'effect'
import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { IdentityText } from '@app-template/ui/identity/domain'
import { IdentityRecognition } from '@app-template/web/identity'
import { Button } from '@app-template/web/kit/button.view'
import { InlineAlert } from '@app-template/web/kit/card.view'
import { PageFrame } from '@app-template/web/kit/page-frame.view'
import { Spinner } from '@app-template/web/kit/spinner.view'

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
    const Notice = h.div.class('m-auto flex flex-col items-center gap-2 py-4')

    const Loading = PageFrame(h, {
      content: [Notice.children(Spinner(h, IdentityText.loading))],
    })
    const ApiFailed = PageFrame(h, {
      content: [
        Notice.children(
          InlineAlert(h, `${IdentityText.apiFailed} Try again in a minute.`),
          Button(h).on('click', IdentityGateMessage.ClickedTryAgain()).children('Try again'),
        ),
      ],
    })
    const CookieBlocked = PageFrame(h, {
      content: [
        Notice.children(
          InlineAlert(
            h,
            `${IdentityText.cookieBlocked} Allow them for this site, then reload the page.`,
          ),
        ),
      ],
    })

    return IdentityRecognition(h, {
      fallback: () => ApiFailed,
      key: String(attempt),
      slots: {
        apiFailed: ApiFailed,
        cookieBlocked: CookieBlocked,
        loading: Loading,
        succeeded: h.slots.page,
      },
    })
  },
})
