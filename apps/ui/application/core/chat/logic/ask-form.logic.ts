import { Effect, type Option, Schema } from 'effect'
import { Component, UiSchema } from 'effect/ui'

import { AskRefusedError } from '#chat/domain/ask/ask.model'
import { ChatId } from '#chat/domain/chat/chat.util'
import type { MessageText } from '#chat/domain/message/message.util'

/**
 * Where the last ask of the draft stands. It holds no error of the client, which the browser's
 * history could not save.
 */
export const AskDelivery = UiSchema.TaggedEnum({
  Asking: {},
  Idle: {},
  /** The api took the call itself as invalid: the question was not sent. */
  Invalid: {},
  /** No answer says whether the api took the question. */
  Lost: {},
  Refused: { error: AskRefusedError },
  UserUnknown: {},
})

const AskFormModel = Schema.Struct({ delivery: AskDelivery, draft: Schema.String })

const AskFormProps = Schema.Struct({
  /** The chat asked in; with none, an ask makes one. */
  chatId: Schema.Option(ChatId),
  /** Whether that chat takes an ask now; a draft is typed meanwhile. */
  takesAsk: Schema.Boolean,
})

export const AskFormMessage = UiSchema.TaggedEnum({
  FailedAsk: { delivery: AskDelivery },
  RequestedAsk: {},
  SucceededAskMessage: { text: Schema.String },
  SucceededCreateChat: { chatId: ChatId, text: Schema.String },
  UpdatedDraft: { text: Schema.String },
})

const AskFormEvent = UiSchema.TaggedEnum({ CreatedChat: { chatId: ChatId } })

export class AskFormPolicy {
  /** What a send asks: none while the last ask runs, where the api lost the user, or of no text. */
  static readonly buildAsk = (
    model: typeof AskFormModel.Type,
    props: typeof AskFormProps.Type,
  ): Option.Option<MessageText> => Effect.runSync(Effect.die(['todo', model, props]))

  /** What Back brings of a form: its draft, and that an ask left in the middle ended unheard. */
  static readonly buildRestored = (model: typeof AskFormModel.Type): typeof AskFormModel.Type =>
    Effect.runSync(Effect.die(['todo', model]))
}

/** The form a user asks with, in a new chat or in one there is, without its view. */
export const AskFormLogic = Component.define({
  events: AskFormEvent,
  message: AskFormMessage,
  model: AskFormModel,
  name: 'AskForm',
  props: AskFormProps,
  restore: (model) => AskFormPolicy.buildRestored(model),
}).logic({
  init: () => ({ delivery: AskDelivery.Idle(), draft: '' }),
  update: {
    FailedAsk: ($, { delivery }) => Effect.runSync(Effect.die(['todo', $.model, delivery])),
    RequestedAsk: ($) => Effect.runSync(Effect.die(['todo', $.model])),
    SucceededAskMessage: ($, { text }) => Effect.runSync(Effect.die(['todo', $.model, text])),
    SucceededCreateChat: ($, { chatId, text }) =>
      Effect.runSync(Effect.die(['todo', $.model, chatId, text])),
    UpdatedDraft: ($, { text }) => Effect.runSync(Effect.die(['todo', $.model, text])),
  },
})
