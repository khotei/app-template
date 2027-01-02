import { HashMap, Match, Option, Schema, String as Str } from 'effect'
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
 * Where the last ask of the draft stands. Of an ask's errors it holds the refusals alone, which
 * have a text each.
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

/** The form of every chat, and of the home page under no chat. */
const AskFormsModel = Schema.HashMap(AskFormProps.fields.chatId, AskFormModel)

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
      HttpApiClientError: () => AskDelivery.Lost(),
      IdentityUnknownError: () => AskDelivery.UserUnknown(),
      LlmUsageGlobalBudgetReachedError: (refusal) => refused(refusal),
      LlmUsageLimitReachedError: (refusal) => refused(refusal),
      RequestInvalidError: () => AskDelivery.Invalid(),
      RunActiveError: (refusal) => refused(refusal),
      RunLimitReachedError: (refusal) => refused(refusal),
    }),
  })
}

const ask = (chatId: Option.Option<ChatId>, text: MessageString) =>
  Option.match(chatId, {
    onNone: () =>
      CreateChat.make({ text }).pipe(
        Command.match({
          onFailure: (error) => toFailedAsk(error),
          onSuccess: ({ id }) => AskFormMessage.SucceededCreateChat({ chatId: id, text }),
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

/** What is drawn of a form. */
type AskFormShown = {
  readonly canSend: boolean
  readonly draft: string
  /** Of a draft that is over what a message may be. */
  readonly length: string | undefined
  readonly notice: string
  readonly readOnly: boolean
}

export class AskFormPolicy {
  /** The form of one chat: empty until the user typed there. */
  static readonly getForm = (
    forms: typeof AskFormsModel.Type,
    chatId: typeof AskFormProps.fields.chatId.Type,
  ): typeof AskFormModel.Type =>
    Option.getOrElse(HashMap.get(forms, chatId), () => ({
      delivery: AskDelivery.Idle(),
      draft: '',
    }))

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
    form: typeof AskFormModel.Type,
    props: typeof AskFormProps.Type,
  ): AskFormShown => {
    const { delivery, draft } = form
    const isOver = MessageLength.isOver(draft)

    return {
      canSend: Option.isSome(AskFormPolicy.buildAsk(form, props)),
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

  /**
   * What the user comes back to of a form they left: its draft, and that an ask left in the middle
   * ended unheard.
   */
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

export const AskFormsMessage = UiSchema.TaggedEnum({
  ChangedForm: { chatId: AskFormProps.fields.chatId, form: AskFormModel },
  ChangedOpenForm: {},
})

/**
 * Holds the forms above the pages, so that each is as the user left it, whichever way they come
 * back, until the page is reloaded or what it is drawn in goes. The open form reports its chat: once
 * it is left, no answer to its ask is heard.
 */
export const AskFormsProvider = Component.define({
  message: AskFormsMessage,
  model: AskFormsModel,
  name: 'AskFormsProvider',
  // Saved with the history, a draft would be there for the next user of the browser.
  restore: false,
  shares: {
    collects: {
      onChange: () => AskFormsMessage.ChangedOpenForm(),
      schema: AskFormProps.fields.chatId,
    },
    receives: ['ChangedForm'],
    value: ({ model }) => model,
  },
}).make({
  init: () => HashMap.empty(),
  update: {
    ChangedForm: ($, { chatId, form }) => HashMap.set($.model, chatId, form),
    ChangedOpenForm: ($) => HashMap.map($.model, (form) => AskFormPolicy.buildRestored(form)),
  },
})

const toChangedForm = ({ chatId }: typeof AskFormProps.Type, form: typeof AskFormModel.Type) =>
  AskFormsMessage.ChangedForm({ chatId, form })

/** The form a user asks with, without its view: `AskForm` and the form of a new chat each draw it. */
export const AskFormLogic = Component.define({
  events: AskFormEvent,
  message: AskFormMessage,
  model: Schema.Struct({}),
  name: 'AskForm',
  props: AskFormProps,
  reads: { forms: { provider: AskFormsProvider, report: (_, { chatId }) => chatId } },
}).logic({
  init: () => ({}),
  update: {
    FailedAsk: ($, { delivery }) =>
      $.send(
        AskFormsProvider,
        toChangedForm($.props, {
          ...AskFormPolicy.getForm($.reads.forms, $.props.chatId),
          delivery,
        }),
      ),
    PickedSuggestion: ($, { text }) => {
      const form = AskFormPolicy.getForm($.reads.forms, $.props.chatId)

      return AskFormPolicy.isOpenToSuggestion(form)
        ? $.send(AskFormsProvider, toChangedForm($.props, edit(form, text)))
        : $.model
    },
    RequestedAsk: ($) => {
      const form = AskFormPolicy.getForm($.reads.forms, $.props.chatId)

      return Option.match(AskFormPolicy.buildAsk(form, $.props), {
        onNone: () => $.model,
        onSome: (text) =>
          $.send(
            AskFormsProvider,
            toChangedForm($.props, { ...form, delivery: AskDelivery.Asking() }),
          ).run(ask($.props.chatId, text)),
      })
    },
    SucceededAskMessage: ($, { text }) =>
      $.send(
        AskFormsProvider,
        toChangedForm($.props, settle(AskFormPolicy.getForm($.reads.forms, $.props.chatId), text)),
      ),
    SucceededCreateChat: ($, { chatId, text }) =>
      $.send(
        AskFormsProvider,
        toChangedForm($.props, settle(AskFormPolicy.getForm($.reads.forms, $.props.chatId), text)),
      ).emit(AskFormEvent.CreatedChat({ chatId })),
    UpdatedDraft: ($, { text }) =>
      $.send(
        AskFormsProvider,
        toChangedForm($.props, edit(AskFormPolicy.getForm($.reads.forms, $.props.chatId), text)),
      ),
  },
})
