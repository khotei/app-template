import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer, Ref } from 'effect'
import { TestClock } from 'effect/testing'
import { Command, Component } from 'effect/ui'
import { HtmlCommand } from 'effect/ui/html'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { FormFocusInvalid } from 'effect/ui/kit'
import { Locator, Story, TestHost } from 'effect/ui/testing'

import { share } from '#testing/api/share.test-fixture'
import { ShareFormCases } from '#testing/l14-form/share-form.test-fixture'
import { AddressTakenError } from '#ui-learning/api/share.model'
import {
  IsAddressTaken,
  ShareChat,
  ShareFormMessage,
  ShareFormNoDeps,
  ShareStatus,
  ShareValidation,
} from '#ui-learning/l14-form/share-form'

const title = HtmlLocator.label('Title')
const address = HtmlLocator.label('Address')
const button = HtmlLocator.role('button', { name: /^Shar/ })
const taken = Locator.text('Another chat has this address')

/** Another user takes the address between the first check of it and the share. */
const TakenMeanwhileLayer = Layer.unwrap(
  Effect.gen(function* () {
    const isTaken = yield* Ref.make(false)
    return Layer.merge(
      IsAddressTaken.toLayer(() => Ref.getAndSet(isTaken, true)),
      ShareChat.toLayer(() => Effect.fail(new AddressTakenError({ address: share.address }))),
    )
  }),
)

const editing = { form: ShareValidation.init(share), status: ShareStatus.Editing() }

describe('ShareValidation', () => {
  it('takes a title of spaces for none', () => {
    const form = ShareValidation.submit(ShareValidation.init({ ...share, title: '  ' }))

    const { fields } = ShareValidation.validate(form)

    assert.deepInclude(fields.title, { errors: ['Give the chat a title'] })
  })
})

describe('ShareForm', () => {
  it.effect('refuses an empty form, and its Model holds no error text', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(ShareFormNoDeps, {})

      story.send(ShareFormMessage.SubmittedForm())

      story.expectNone()
      assert.deepStrictEqual(story.model, {
        form: {
          edited: [],
          rejected: {},
          submitted: true,
          touched: [],
          values: { address: '', title: '' },
        },
        status: ShareStatus.Editing(),
      })
    }),
  )

  it.effect('shows what is wrong under each field once the user submits', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ShareFormCases.empty)
      yield* play.expect(HtmlLocator.role('alert')).toBeAbsent()

      yield* play.click(button)

      yield* play.expect(Locator.text('Give the chat a title')).toExist()
      yield* play.expect(Locator.text('Pick an address')).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('shows what is wrong with the field the user types in, and with no other', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ShareFormCases.empty)

      yield* play.type(address, 'ab')

      yield* play.expect(HtmlLocator.role('alert')).toHaveText('Use 3 to 30 of a-z, 0-9 and -')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('says that an address is taken once the user stops typing', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ShareFormCases.empty)
      yield* play.type(address, 'team')

      yield* play.type(address, 'team-notes')

      yield* play.expect(Locator.text('Checking…')).toExist()
      yield* TestClock.adjust('1 second')
      yield* play.expect(taken).toExist()
      assert.strictEqual(play.root.fetches().length, 1)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('says nothing of an address that is free', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ShareFormCases.empty)

      yield* play.type(address, share.address)
      yield* TestClock.adjust('1 second')

      yield* play.expect(taken).toBeAbsent()
      yield* play.expect(Locator.text('Checking…')).toBeAbsent()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('never shows the answer to one address under another', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ShareFormCases.empty)
      yield* play.type(address, 'team-notes')
      yield* TestClock.adjust('1 second')

      yield* play.type(address, 'team-notes-2')

      yield* play.expect(taken).toBeAbsent()
      yield* play.expect(Locator.text('Checking…')).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('asks once about an address the user comes back to', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ShareFormCases.empty)
      yield* play.type(address, 'team-notes')
      yield* TestClock.adjust('1 second')
      yield* play.type(address, 'te')

      yield* play.type(address, 'team-notes')
      yield* TestClock.adjust('1 second')

      yield* play.expect(taken).toExist()
      assert.strictEqual(play.root.fetches().length, 1)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('shares before the check has answered', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ShareFormCases.empty)
      yield* play.type(title, share.title)
      yield* play.type(address, share.address)

      yield* play.click(button)

      yield* play.expect(button).toHaveText('Sharing…')
      yield* play.expect(HtmlLocator.role('alert')).toBeAbsent()
      yield* TestClock.adjust('1 second')
      const shared = Locator.text('"Notes on Layers" is shared at /s/layer-notes')
      yield* play.expect(shared).toBeFocused()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect.each([
    { name: 'refuses a second share while one runs', status: ShareStatus.Sharing() },
    { name: 'refuses to share what is shared', status: ShareStatus.Shared({ share }) },
  ])('$name', ({ status }) =>
    Effect.gen(function* () {
      const story = yield* Story.make(ShareFormNoDeps, {})
      story.given({ ...editing, status }).loaded('isTaken', false)
      const before = story.model

      story.send(ShareFormMessage.SubmittedForm())

      assert.strictEqual(story.model, before)
      story.expectNone()
    }),
  )

  it.effect('keeps what the user typed as it is while the share runs', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ShareFormCases.sharing)

      yield* play.expect(title).toHaveAttribute('readonly')
      yield* play.expect(address).toHaveAttribute('readonly')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('puts the refusal of the api under the address', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ShareFormCases.empty)
      yield* play.type(title, share.title)
      yield* play.type(address, 'team-notes')

      yield* play.click(button)
      yield* TestClock.adjust('500 millis')

      yield* play.expect(taken).toExist()
      yield* play.expect(button).toHaveText('Share')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('drops the refusal of the api once the user edits the address', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ShareFormCases.taken)
      yield* play.expect(taken).toExist()

      yield* play.type(address, 'team-notes-2')

      yield* play.expect(taken).toBeAbsent()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('asks again about an address the api refused, once the user comes back to it', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Component.provide(ShareFormNoDeps, TakenMeanwhileLayer), {})
      yield* play.type(title, share.title)
      yield* play.type(address, share.address)
      yield* TestClock.adjust('1 second')
      yield* play.click(button)
      yield* play.type(address, 'layer-notes-2')

      yield* play.type(address, share.address)
      yield* TestClock.adjust('1 second')

      yield* play.expect(taken).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  // By the Command alone: the test's host has no page, so the focus itself is seen on the page.
  it.effect('leads the user back to what the api refused', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(ShareFormNoDeps, {})
      story.given({ ...editing, status: ShareStatus.Sharing() }).loaded('isTaken', false)

      story.send(ShareFormMessage.RejectedAddress())

      story.expectExact(FormFocusInvalid).resolve(FormFocusInvalid, Component.noop)
    }),
  )

  it.effect('says that no answer came, and keeps what the user typed', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ShareFormCases.failed)

      yield* play.expect(HtmlLocator.role('alert')).toHaveText('No answer came. Try again.')
      yield* play.expect(address).toHaveValue(share.address)
      yield* play.expect(button).toHaveText('Share')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('shares again after no answer came', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(ShareFormNoDeps, {})
      story.given({ ...editing, status: ShareStatus.Failed() }).loaded('isTaken', false)

      story.send(ShareFormMessage.SubmittedForm())

      // A step compares the Command and its arguments, never what `match` makes of its end.
      const sent = Command.match(ShareChat.make({ payload: share }), {
        onFailure: () => Component.noop,
        onSuccess: () => Component.noop,
      })
      assert.deepStrictEqual(story.model.status, ShareStatus.Sharing())
      story.expectExact(sent).resolve(ShareChat, share).resolve(HtmlCommand.Focus, { found: true })
    }),
  )

  it.effect('says no more of the last share once the form refuses the next', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ShareFormCases.failed)
      yield* play.type(address, 'ab')

      yield* play.click(button)

      yield* play.expect(HtmlLocator.role('alert')).toHaveText('Use 3 to 30 of a-z, 0-9 and -')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('takes a check that got no answer for no verdict', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ShareFormCases.failed)

      yield* play.type(address, 'layer-notes-2')
      yield* TestClock.adjust('1 second')

      yield* play.expect(Locator.text('Checking…')).toBeAbsent()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.each([
    {
      name: 'a form at rest as it was',
      restored: ShareStatus.Editing(),
      saved: ShareStatus.Editing(),
    },
    {
      name: 'a share with no answer as it was',
      restored: ShareStatus.Failed(),
      saved: ShareStatus.Failed(),
    },
    {
      name: 'a shared chat as it was',
      restored: ShareStatus.Shared({ share }),
      saved: ShareStatus.Shared({ share }),
    },
    {
      name: 'a share that ran as one with no answer',
      restored: ShareStatus.Failed(),
      saved: ShareStatus.Sharing(),
    },
  ])('brings back $name after a save', ({ restored, saved }) => {
    const { restore } = ShareFormNoDeps.definition

    const model = restore && restore({ ...editing, status: saved }, {})

    assert.deepStrictEqual(model, { ...editing, status: restored })
  })
})
