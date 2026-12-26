import { Layer, Match, Option, Schema } from 'effect'
import { AsyncResult } from 'effect/reactivity'
import { Command, Component, UiHttpApi, UiSchema, Validation } from 'effect/ui'
import { Html, HtmlCommand } from 'effect/ui/html'
import { Field, fieldValidationProps, Form, FormFocusInvalid, Input } from 'effect/ui/kit'

import { ApiClient } from '#ui-learning/api/api.client'
import { PageHttpClientLayer } from '#ui-learning/api/api.layer'
import { Api } from '#ui-learning/api/chat.http'
import {
  maxAddressLength,
  minAddressLength,
  Share,
  ShareAddress,
  ShareTitle,
} from '#ui-learning/api/share.model'

/*
 * A form: where do a field's errors live?
 *
 *   what is wrong                          where it lives
 *   the value breaks the form's rule       nowhere: `validate` works it out of what was typed
 *   the address is taken, says the check   in the query's cache
 *   the address is taken, says the share   in the Model, until the user edits it
 *   the api gave no answer                 in the Model, as a status: it is no field's error
 *
 *   a key ─ChangedField─▶ values ─┬─ validate ──────────────────────▶ the text under the field
 *                                 └─ IsAddressTaken, once the typing stops ─▶ the same place
 *   submit ─▶ validate ─┬─ something wrong ─▶ shown, and nothing is sent
 *                       └─ all right ─▶ ShareChat ─┬─ shared ─▶ Shared
 *                                                  ├─ 409 ────▶ `reject`, the focus on the address
 *                                                  └─ no answer ─▶ Failed, "Try again"
 *
 * Read this file from STEP 1 to STEP 6, then `share-form.css`, and make the change at the end. The
 * rules for an address and a title are in `../api/share.model.ts`. The markers and `ui/` are
 * explained at the top of the first two lessons, a query in the twelfth, a write in the thirteenth.
 *
 * A save of this file reloads the page and keeps what you typed, and what is wrong with it, but not
 * the focus. The browser's own reload starts with an empty form. After either the api starts over,
 * as it lives in the page: one shared chat, at "team-notes".
 *
 * Run it from the repository's root:
 *   bun --bun vitest run --project unit apps/ui-learning/l14-form
 *   make ui-learning-dev, then open `/l14-form` at the URL it prints; `/__workbench/` lists the
 *   cases
 */

const addressText = `Use ${minAddressLength} to ${maxAddressLength} of a-z, 0-9 and -`

// `Schema.is` makes of a Schema a function that says whether a value fits it.
const isTitle = Schema.is(ShareTitle)

/*
 * STEP 1. The rules, a value outside the component.
 *
 * ⚛️ React Hook Form's `register(name, rules)`, or its resolver over a Zod schema.
 * 🔬 `ui/Validation.ts › make`. `Rule` there has the ready ones, `maxLength` and `email` among
 *    them, and a rule of your own is a pair, `[(value, values) => boolean, 'the text']`.
 * ⚠️ `required` counts characters, so three spaces pass it. `isEmpty` says what empty means here:
 *    a title that the api's own rule refuses.
 * 🧪 Delete `isEmpty: …`: "takes a title of spaces for none" fails. On the page a title of one
 *    space passes, the client refuses to send it by the api's rule, and the page says "No answer
 *    came", though no share was sent.
 *
 * `fromSchema` makes a rule of a Schema: the api decodes an address by the same `ShareAddress`, so
 * the two can't disagree. It has one text for all that the Schema refuses.
 *
 * `mode` says when a field starts to show what is wrong: `onChange` from its first edit, `onBlur`
 * once the user leaves it, which a row of yours has to tell it by `blur`, `onSubmit` after a try to
 * submit. That try shows every field, whatever the mode.
 * 🧪 Write `onSubmit`, which is also the default: "shows what is wrong with the field the user types
 *    in, and with no other" and four more fail. On the page type "ab" as the address: nothing is
 *    said until you submit.
 */
export const ShareValidation = Validation.make(
  {
    address: {
      required: 'Pick an address',
      rules: [Validation.Rule.fromSchema(ShareAddress, addressText)],
    },
    title: { isEmpty: (text) => !isTitle(text), required: 'Give the chat a title' },
  },
  { mode: 'onChange' },
)

/*
 * STEP 2. The Model: what the user did, and what only the api can know.
 *
 * ⚛️ `formState.errors`, or a `useState` for each error, which an edit has to clear.
 * 🔬 `ui/Validation.ts › State`: `values` as typed, the names `edited` and `touched`, `submitted`,
 *    and `rejected`, the one place for a text: STEP 4 fills it.
 * ⚡ No copy of what `validate` works out, so an edit has none to clear, and none can go stale.
 *
 * In the devtools a key is a `ChangedField` of `ShareForm`, whose changes hold no text of an error.
 * Share "team-notes", and `RejectedAddress` is the one row that brings such a text.
 */
export const ShareStatus = UiSchema.TaggedEnum({
  Editing: {},
  Failed: {},
  Shared: { share: Share },
  Sharing: {},
})

export const ShareFormModel = Schema.Struct({ form: ShareValidation.State, status: ShareStatus })

const FieldName = Schema.Literals(['address', 'title'])

export const ShareFormMessage = UiSchema.TaggedEnum({
  ChangedField: { name: FieldName, value: Schema.String },
  FailedShareChat: {},
  RejectedAddress: {},
  SubmittedForm: {},
  SucceededShareChat: { share: Share },
})

/*
 * STEP 3. The check on the api: a read, so a query, and its answer is one more thing `validate`
 * takes, beside what was typed.
 *
 * ⚛️ An `async` rule in `register`, with a debounce and a flag against late answers.
 * 🔬 `ui/Validation.ts › Checks`: for a field, an `AsyncResult` of a list of texts, empty when all
 *    is well. Until it has come, the field is `Validating`. The form's own rules go first.
 * ⚠️ A check may not fail: `Checks` has no place for an error, so say here what one means. No
 *    answer is no verdict, and the share itself decides.
 * 🧪 Delete `, { waiting }`: "never shows the answer to one address under another" fails. While a
 *    query waits for its new answer it keeps the last one, and marks it so. On the page type
 *    "team-notes", wait for the answer and add "2": "Another chat has this address" stays a moment.
 * 🧪 Write `AsyncResult.initial()` in place of `undefined`: "takes a check that got no answer for no
 *    verdict" fails. Only the workbench shows it: in `ShareForm/failed` type one more letter to the
 *    address, and "Checking…" stays for good.
 */
export class IsAddressTaken extends UiHttpApi.QueryService<IsAddressTaken>()(
  '@app-template/apps/ui-learning/l14-form/IsAddressTaken',
  {
    api: Api,
    client: ApiClient,
    endpoint: 'isAddressTaken',
    group: 'shares',
    staleTime: '30 seconds',
  },
) {}

const takenText = 'Another chat has this address'

const validateShare = (
  form: typeof ShareValidation.State.Type,
  isTaken: AsyncResult.AsyncResult<boolean, unknown>,
) =>
  ShareValidation.validate(form, {
    address: AsyncResult.match(isTaken, {
      onFailure: () => undefined,
      onInitial: () => AsyncResult.initial(),
      onSuccess: ({ value, waiting }) => AsyncResult.success(value ? [takenText] : [], { waiting }),
    }),
  })

export class ShareChat extends UiHttpApi.CommandService<ShareChat>()(
  '@app-template/apps/ui-learning/l14-form/ShareChat',
  {
    api: Api,
    client: ApiClient,
    endpoint: 'share',
    group: 'shares',
    /*
     * However a share ends, the check's answer may be old, so it is asked again, as in the
     * thirteenth lesson. Without this an address that was free, and that the api then refused, is
     * free again once the user edits it and comes back, until `staleTime` is over.
     */
    invalidates: () => [IsAddressTaken],
  },
) {}

// Names for the elements that a focus goes to: the sixth lesson.
const FormRoot = Html.ref('ShareForm.form', 'form')
const SharedText = Html.ref('ShareForm.shared', 'p')

export const ShareFormNoDeps = Html.component({
  message: ShareFormMessage,
  model: ShareFormModel,
  name: 'ShareForm',
  queries: {
    isTaken: {
      /*
       * `passes` asks the form's own rules alone, whatever the `mode` shows.
       * ⚡ An address they refuse is never asked about, one that is typed only after the last key,
       *    and one that is typed again within `staleTime` has its answer already.
       * 🧪 Delete `debounce`: "says that an address is taken once the user stops typing" fails, as
       *    the api is asked twice. On the page "Checking…" is shorter.
       */
      args: ({ model }) =>
        ShareValidation.passes(model.form, 'address')
          ? { params: { address: model.form.values.address } }
          : undefined,
      debounce: '300 millis',
      query: IsAddressTaken,
    },
  },
  /*
   * As in the second lesson: a save cuts the share that runs, and "Sharing…" would stay for good.
   * Each table over `status` has a row per status and no default, so a fifth does not compile until
   * it has its row in each.
   */
  restore: (model) => ({
    ...model,
    status: Match.valueTags(model.status, {
      Editing: (status) => status,
      Failed: (status) => status,
      Shared: (status) => status,
      Sharing: () => ShareStatus.Failed(),
    }),
  }),
}).make({
  init: () => ({
    form: ShareValidation.init({ address: '', title: '' }),
    status: ShareStatus.Editing(),
  }),

  /*
   * STEP 4. `update`: a submit is refused here, or by the api.
   *
   * ⚛️ `handleSubmit(onValid)`, and `setError('address', …)` in its `catch`.
   * 🔬 `ui/Validation.ts › validate` answers `fields`, which the view draws, and `value`: all the
   *    values, and only when none is wrong. So what is sent has passed, and there is no
   *    `isValid` to forget.
   */
  update: {
    // The function gets the old `form`, as in the third lesson, and `change` makes the next one.
    ChangedField: ($, { name, value }) =>
      $.evolve({ form: (form) => ShareValidation.change(form, name, value) }),
    /*
     * ⚠️ No answer is no refusal: the api may have shared the chat. The check, asked again, then
     *    says that its address is taken, and so does a second try. An answer the endpoint does not
     *    declare, a 500 say, comes here too, as in the thirteenth lesson.
     */
    FailedShareChat: ($) => $.evolve({ status: ShareStatus.Failed() }),
    /*
     * Someone else may take the address between the check and the share, so the api decides again.
     * ⚠️ Here a text does go in the Model, as no rule of the form can work it out. `change` drops
     *    it at the next edit of that field: `ui/Validation.ts › make`.
     * 🔬 `Form`, in STEP 5, looks for a wrong field right after a submit, and this refusal comes
     *    later: `ui/kit/Form.ts › FormFocusInvalid` is the same search, asked for by hand.
     * ⚠️ It looks in the element that has the ref. Leave `.ref(FormRoot)` out of the view, and it
     *    finds nothing, in silence: no test sees that, as the test's host has no page.
     * 🧪 Delete `form: …`: "puts the refusal of the api under the address" fails, and so does "drops
     *    the refusal of the api once the user edits the address". The page hardly shows it: the
     *    check, asked again, brings the same text 0.4 s later.
     * 🧪 Delete `.run(…)`: "leads the user back to what the api refused" fails. On the page give a
     *    title, type "team-notes", then press Tab and Space within 0.7 s: the focus stays on the
     *    button. Any later the check has marked the address by itself, and `Form` finds it.
     */
    RejectedAddress: ($) =>
      $.evolve({
        form: (form) => ShareValidation.reject(form, { address: [takenText] }),
        status: ShareStatus.Editing(),
      }).run(FormFocusInvalid.make({ ref: FormRoot })),
    /*
     * ⚠️ It asks the form's own rules and leaves out the check, where the library's guide takes
     *    both, `repos/effect/ai-docs/src/90_ui/06_forms/20_async-check.ts`. There an Enter pressed
     *    while the address is "Checking…" sends nothing, and nobody tells the user to press again.
     * 🧪 Write `validateShare($.model.form, $.queries.isTaken).value`, as the guide does: "shares
     *    before the check has answered" and two more fail. On the page press Enter while the
     *    address is "Checking…": that goes, and nothing is shared.
     * 🧪 Write `submit()` in place of `$.model` in the row `Sharing`: "refuses a second share while
     *    one runs" fails. On the page press Enter twice, fast, on an address nobody has: the chat
     *    is shared, then the form is back and says that another chat has its address.
     */
    SubmittedForm: ($) => {
      const submit = () =>
        Option.match(ShareValidation.validate($.model.form).value, {
          onNone: () =>
            $.evolve({
              form: (form) => ShareValidation.submit(form),
              // "No answer came" was said of the last try, and this one is not sent.
              status: ShareStatus.Editing(),
            }),
          onSome: (share) =>
            $.evolve({ status: ShareStatus.Sharing() }).run(
              Command.match(ShareChat.make({ payload: share }), {
                onFailure: (error) =>
                  Match.valueTags(error, {
                    AddressTakenError: () => ShareFormMessage.RejectedAddress(),
                    HttpApiClientError: () => ShareFormMessage.FailedShareChat(),
                  }),
                onSuccess: (shared) => ShareFormMessage.SucceededShareChat({ share: shared }),
              }),
            ),
        })
      return Match.valueTags($.model.status, {
        Editing: () => submit(),
        Failed: () => submit(),
        Shared: () => $.model,
        Sharing: () => $.model,
      })
    },
    // The form goes, and the focus with it, so the text that takes its place gets the focus.
    SucceededShareChat: ($, { share }) =>
      $.evolve({ status: ShareStatus.Shared({ share }) }).run(
        HtmlCommand.focus(SharedText, () => Component.noop),
      ),
  },

  /*
   * STEP 5. The view, over three pieces of the kit. `Form` and `Field` are headless, as the menu of
   * the sixth lesson; `Input` is a function of `h`.
   *
   * ⚛️ `<Controller>` around a field of a design system, `FormProvider`, `shouldFocusError`.
   * 🔬 `ui/kit/Field.ts › Field` ties a label, a control and an error by ids it makes, and writes
   *    `aria-invalid` and `data-invalid`. `ui/kit/Form.ts › focusInvalid`: after each submit the
   *    focus goes to the first field that is wrong. No test sees that, as the test's host has no
   *    page. `Form` also turns the browser's own checks off.
   * ⚠️ `Field` decides nothing: it is told, and `fieldValidationProps` tells it. It has no part
   *    for "Checking…", so that is drawn here.
   * ⚠️ The button is never `disabled`: a dead button does not say what is missing, and a submit
   *    does.
   *
   * In an app `drawField` stands in the app's own kit, as in the ninth lesson, and no feature
   * imports `effect/ui/kit`.
   */
  view: (h, model) => {
    const { fields } = validateShare(model.form, h.queries.isTaken)

    const drawField = ({
      isReadonly,
      label,
      name,
    }: {
      readonly isReadonly: boolean
      readonly label: string
      readonly name: typeof FieldName.Type
    }) =>
      Field(h, {
        key: name,
        props: fieldValidationProps(fields[name]),
        view: (field) =>
          field
            .root(h.div)
            .class('share-form__field')
            .children(
              field.label(h.label).children(label),
              Input(h, {
                element: field.control(h.input),
                onUpdate: ({ value }) => ShareFormMessage.ChangedField({ name, value }),
                props: { value: fields[name].value },
              })
                /*
                 * What is sent stays what is shown. `readonly` and not `disabled`, which would take
                 * the focus away from a user who pressed Enter in the field.
                 * 🧪 Delete `.attr('readonly', …)`: "keeps what the user typed as it is while the
                 *    share runs" fails. On the page share "team-notes" and type on at once: the
                 *    api's refusal lands on an address it never saw.
                 */
                .attr('readonly', isReadonly ? '' : undefined),
              Match.valueTags(fields[name], {
                // `?.`, as the part is `undefined` while the field is not invalid.
                Invalid: ({ errors }) => field.error(h.p)?.children(errors[0]),
                NotValidated: () => null,
                Valid: () => null,
                Validating: () => h.p.children('Checking…'),
              }),
            ),
      })

    const drawForm = ({
      isFailed,
      isSharing,
    }: {
      readonly isFailed: boolean
      readonly isSharing: boolean
    }) =>
      Form(h, {
        // A function, not a table with a row per event: `Submitted` is the only one `Form` has. It
        // also carries the controls by their `name`, which are not needed, as the Model has them.
        onEmit: () => ShareFormMessage.SubmittedForm(),
        view: (form) =>
          form
            .root(h.form.ref(FormRoot))
            .class('share-form')
            .children(
              drawField({ isReadonly: isSharing, label: 'Title', name: 'title' }),
              drawField({ isReadonly: isSharing, label: 'Address', name: 'address' }),
              h.button.children(isSharing ? 'Sharing…' : 'Share'),
              isFailed ? h.p.attr('role', 'alert').children('No answer came. Try again.') : null,
            ),
      })

    return Match.valueTags(model.status, {
      Editing: () => drawForm({ isFailed: false, isSharing: false }),
      Failed: () => drawForm({ isFailed: true, isSharing: false }),
      Shared: ({ share }) =>
        h.p
          .class('share-form')
          .ref(SharedText)
          .attr('tabindex', '-1')
          .children(`"${share.title}" is shared at /s/${share.address}`),
      Sharing: () => drawForm({ isFailed: false, isSharing: true }),
    })
  },
})

/*
 * STEP 6. Its Layers, as in the thirteenth lesson: the query and the Command call `ApiClient`, and
 * the handlers in `../api` answer it, inside this page.
 */
export const ShareFormLayer = Layer.mergeAll(IsAddressTaken.layer, ShareChat.layer).pipe(
  Layer.provide(ApiClient.layer),
  Layer.provide(PageHttpClientLayer),
)

export const ShareForm = Component.provide(ShareFormNoDeps, ShareFormLayer)

/*
 * YOUR CHANGE. A "Clear" button beside "Share": the form is as it was at the start, and nothing is
 * said of it. While a share runs it does nothing: `update` refuses the click, and the button is not
 * `disabled`, as a test clicks it.
 *
 * Paste these tests at the end of `describe('ShareForm')` in `__tests__/share-form.test.ts`, see
 * them fail, and make them pass:
 *
 *   const clear = HtmlLocator.role('button', { name: 'Clear' })
 *
 *   it.effect.each(['failed', 'refused', 'taken'] as const)(
 *     'starts over from "%s" once the user clicks Clear',
 *     (name) =>
 *       Effect.gen(function* () {
 *         const play = yield* HtmlPlay.fromCase(ShareFormCases[name])
 *         yield* play.expect(HtmlLocator.role('alert')).toExist()
 *
 *         yield* play.click(clear)
 *
 *         assert.deepStrictEqual(play.root.model(), {
 *           form: ShareValidation.init({ address: '', title: '' }),
 *           status: ShareStatus.Editing(),
 *         })
 *       }).pipe(Effect.provide(TestHost.layer())),
 *   )
 *
 *   it.effect('leaves a share that runs alone', () =>
 *     Effect.gen(function* () {
 *       const play = yield* HtmlPlay.fromCase(ShareFormCases.sharing)
 *
 *       yield* play.click(clear)
 *
 *       yield* play.expect(address).toHaveValue(share.address)
 *       yield* play.expect(button).toHaveText('Sharing…')
 *     }).pipe(Effect.provide(TestHost.layer())),
 *   )
 *
 * The values are not all that has to go: the Model also holds the api's refusal and the try to
 * submit. A button inside a form submits it, unless it says otherwise: the sixth lesson's trigger
 * does.
 */
