import { Effect, Layer } from 'effect'
import { HttpApiClientError } from 'effect/http-api'
import { Case } from 'effect/ui/testing'

import {
  IsAddressTaken,
  ShareChat,
  ShareFormLayer,
  ShareFormMessage,
  ShareFormNoDeps,
  ShareStatus,
  ShareValidation,
} from '#ui-learning/l14-form/share-form'

/** Fixture: a share the api takes, its address free when the page starts. */
export const share = { address: 'layer-notes', title: 'Notes on Layers' }

const filled = ShareValidation.init(share)

const noAnswer = new HttpApiClientError.HttpApiClientError({ kind: 'TransportError' })

/**
 * Fixtures: the form at its start, with no answer from the api, refused by its own rules, while a
 * share runs, and refused by the api. Each is a page of the workbench,
 * `/__workbench/ShareForm/<key>`, and a start for a test.
 */
export const ShareFormCases = Case.make(ShareFormNoDeps, {
  empty: { layer: ShareFormLayer },
  failed: {
    layer: Layer.merge(
      IsAddressTaken.toLayer(() => Effect.fail(noAnswer)),
      ShareChat.toLayer(() => Effect.fail(noAnswer)),
    ),
    messages: [ShareFormMessage.SubmittedForm()],
    model: { form: filled, status: ShareStatus.Editing() },
  },
  refused: { layer: ShareFormLayer, messages: [ShareFormMessage.SubmittedForm()] },
  // A Model alone: nothing runs, so nothing ends it.
  sharing: { layer: ShareFormLayer, model: { form: filled, status: ShareStatus.Sharing() } },
  taken: {
    layer: ShareFormLayer,
    messages: [ShareFormMessage.RejectedAddress()],
    model: {
      form: ShareValidation.init({ ...share, address: 'team-notes' }),
      status: ShareStatus.Sharing(),
    },
  },
})
