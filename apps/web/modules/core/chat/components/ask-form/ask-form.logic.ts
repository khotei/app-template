import { Match, Option, Schema, String as Str } from 'effect'
import { Command, Component, UiSchema } from 'effect/ui'

import { ChatId } from '@app-template/domain/chat'
import {
  AskMessage,
  AskRefusedError,
  AskText,
  CreateChat,
  MessageLength,
  MessageString,
} from '@app-template/ui/chat'

/**
 * Where the last ask of the draft stands. Of the client's errors it holds the refusals alone: one
 * that lost the answer has no JSON form, so the browser's history could not save it.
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
  /** Picked one of the texts an interface suggests to ask first. */
  PickedSuggestion: { text: Schema.String },
  RequestedAsk: {},
  SucceededAskMessage: { text: Schema.String },
  SucceededCreateChat: { chatId: ChatId, text: Schema.String },
  UpdatedDraft: { text: Schema.String },
})

const AskFormEvent = UiSchema.TaggedEnum({ CreatedChat: { chatId: ChatId } })

const toFailedAsk = (error: typeof AskMessage.error.Type) => {
  const refused = (refusal: AskRefusedError) => AskDelivery.Refused({ error: refusal })

  return AskFormMessage.FailedAsk({
    delivery: Match.valueTags(error, {
      ChatNotFoundError: (refusal) => refused(refusal),
      HttpClientError: () => AskDelivery.Lost(),
      IdentityUnknownError: () => AskDelivery.UserUnknown(),
      LlmUsageGlobalBudgetReachedError: (refusal) => refused(refusal),
      LlmUsageLimitReachedError: (refusal) => refused(refusal),
      RequestInvalidError: () => AskDelivery.Invalid(),
      RunActiveError: (refusal) => refused(refusal),
      RunLimitReachedError: (refusal) => refused(refusal),
      SchemaError: () => AskDelivery.Lost(),
    }),
  })
}

const ask = (chatId: Option.Option<ChatId>, text: MessageString) =>
  Option.match(chatId, {
    onNone: () =>
      CreateChat.make({ text }).pipe(
        Command.match({
          onFailure: (error) => toFailedAsk(error),
          onSuccess: (id) => AskFormMessage.SucceededCreateChat({ chatId: id, text }),
        }),
      ),
    onSome: (id) =>
      AskMessage.make({ chatId: id, text }).pipe(
        Command.match({
          onFailure: (error) => toFailedAsk(error),
          onSuccess: () => AskFormMessage.SucceededAskMessage({ text }),
        }),
      ),
  })

/** The form as its draft becomes `text`: what is said of the last ask is said of the text before. */
const edit = ({ delivery }: typeof AskFormModel.Type, text: string) => ({
  delivery: AskDelivery.match(delivery, {
    Asking: () => delivery,
    Idle: () => delivery,
    Invalid: () => AskDelivery.Idle(),
    Lost: () => AskDelivery.Idle(),
    Refused: () => AskDelivery.Idle(),
    UserUnknown: () => delivery,
  }),
  draft: text,
})

/** The form once `text` was asked: a draft typed on meanwhile stays. */
const settle = ({ draft }: typeof AskFormModel.Type, text: string) => ({
  delivery: AskDelivery.Idle(),
  draft: draft === text ? '' : draft,
})

/** What the form shows of its Model. */
type AskFormShown = {
  readonly canSend: boolean
  readonly draft: string
  /** Of a draft that is over what a message may be. */
  readonly length: string | undefined
  readonly notice: string
  readonly readOnly: boolean
}

export class AskFormPolicy {
  /**
   * None unless the chat takes an ask, no ask is out, the user is known and `MessageString` takes the
   * draft.
   */
  static readonly buildAsk = (
    { delivery, draft }: typeof AskFormModel.Type,
    { takesAsk }: typeof AskFormProps.Type,
  ): Option.Option<MessageString> => {
    const isFree = AskDelivery.match(delivery, {
      Asking: () => false,
      Idle: () => true,
      Invalid: () => true,
      Lost: () => true,
      Refused: () => true,
      UserUnknown: () => false,
    })

    return takesAsk && isFree ? Schema.decodeOption(MessageString)(draft) : Option.none()
  }

  /** Whether a suggested text may fill the draft: none takes the place of the user's own words. */
  static readonly isOpenToSuggestion = ({ draft }: typeof AskFormModel.Type): boolean =>
    Str.isEmpty(draft)

  /**
   * What the form shows. A first question makes a chat whose page takes this one's place, so what
   * would be typed on meanwhile stays behind: the field only reads until then.
   */
  static readonly buildShown = (
    model: typeof AskFormModel.Type,
    props: typeof AskFormProps.Type,
  ): AskFormShown => {
    const { delivery, draft } = model
    const isOver = MessageLength.isOver(draft)

    return {
      canSend: Option.isSome(AskFormPolicy.buildAsk(model, props)),
      draft,
      length: isOver ? AskText.buildLength(draft) : undefined,
      notice: isOver
        ? 'Shorten the message to send it.'
        : AskDelivery.match(delivery, {
            Asking: () => '',
            Idle: () => '',
            Invalid: () => AskText.notSent,
            Lost: () => AskText.lost,
            Refused: ({ error }) => AskText.buildRefusal(error),
            UserUnknown: () => AskText.notSent,
          }),
      readOnly:
        Option.isNone(props.chatId) &&
        AskDelivery.match(delivery, {
          Asking: () => true,
          Idle: () => false,
          Invalid: () => false,
          Lost: () => false,
          Refused: () => false,
          UserUnknown: () => false,
        }),
    }
  }

  /** What Back brings of a form: its draft, and that an ask left in the middle ended unheard. */
  static readonly buildRestored = ({
    delivery,
    draft,
  }: typeof AskFormModel.Type): typeof AskFormModel.Type => ({
    delivery: AskDelivery.match(delivery, {
      Asking: () => AskDelivery.Lost(),
      Idle: () => AskDelivery.Idle(),
      Invalid: () => AskDelivery.Idle(),
      Lost: () => AskDelivery.Lost(),
      Refused: () => AskDelivery.Idle(),
      UserUnknown: () => AskDelivery.Idle(),
    }),
    draft,
  })
}

/** The form a user asks with, without its view: `AskForm` and the form of a new chat each draw it. */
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
    FailedAsk: ($, { delivery }) => $.evolve({ delivery }),
    PickedSuggestion: ($, { text }) =>
      AskFormPolicy.isOpenToSuggestion($.model) ? $.set(edit($.model, text)) : $.model,
    RequestedAsk: ($) =>
      Option.match(AskFormPolicy.buildAsk($.model, $.props), {
        onNone: () => $.model,
        onSome: (text) =>
          $.evolve({ delivery: AskDelivery.Asking() }).run(ask($.props.chatId, text)),
      }),
    SucceededAskMessage: ($, { text }) => $.set(settle($.model, text)),
    SucceededCreateChat: ($, { chatId, text }) =>
      $.set(settle($.model, text)).emit(AskFormEvent.CreatedChat({ chatId })),
    UpdatedDraft: ($, { text }) => $.set(edit($.model, text)),
  },
})
