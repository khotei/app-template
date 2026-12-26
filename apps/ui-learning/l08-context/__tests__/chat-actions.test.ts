import { assert, describe, it } from '@effect/vitest'
import { Effect, Schema } from 'effect'
import { type Component } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { HtmlLocator, HtmlPlay, HtmlScene } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { ChatActionsCases } from '#testing/l08-context/chat-actions.test-fixture'
import { ActionButton, ActionGroup } from '#ui-learning/l08-context/chat-actions'

const pinMessage = { target: 'message', verb: 'Pin' }

const buttons = {
  lock: HtmlLocator.role('button', { name: 'Lock chat' }),
  pinChat: HtmlLocator.role('button', { name: 'Pin chat' }),
  pinMessage: HtmlLocator.role('button', { name: 'Pin message' }),
  unlock: HtmlLocator.role('button', { name: 'Unlock chat' }),
  unpinChat: HtmlLocator.role('button', { name: 'Unpin chat' }),
  unpinMessage: HtmlLocator.role('button', { name: 'Unpin message' }),
}

type GroupProps = Component.Props<typeof ActionGroup>

/** One button in two groups, as each case sets them: a group has no `view` to mount alone. */
const drawInGroups = ({ inner, outer }: Record<'inner' | 'outer', GroupProps>) =>
  HtmlPlay.make(
    Html.component({ message: Schema.Never, model: Schema.Struct({}), name: 'TwoGroups' }).make({
      init: () => ({}),
      update: ($) => $.model,
      view: (h) =>
        ActionGroup(h, {
          props: outer,
          view: () =>
            ActionGroup(h, { props: inner, view: () => ActionButton(h, { props: pinMessage }) }),
        }),
    }),
    {},
  )

describe('ActionGroup', () => {
  it.effect.each([
    { inner: { isCompact: true }, name: 'the inner one silent on it' },
    { inner: { isDisabled: false }, name: 'the inner one saying it is on' },
  ])('turns a button off from two groups up, $name', ({ inner }) =>
    Effect.gen(function* () {
      const play = yield* drawInGroups({ inner, outer: { isDisabled: true } })

      yield* play.expect(buttons.pinMessage).toBeDisabled()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect.each([
    { inner: { isCompact: true }, name: 'compact', outer: {}, text: 'Pin' },
    {
      inner: { isCompact: false },
      name: 'not compact',
      outer: { isCompact: true },
      text: 'Pin message',
    },
    { inner: {}, name: 'silent, as is the one around it', outer: {}, text: 'Pin message' },
  ])('says "$text" where the nearest group is $name', ({ inner, outer, text }) =>
    Effect.gen(function* () {
      const play = yield* drawInGroups({ inner, outer })

      yield* play.expect(buttons.pinMessage).toHaveText(text)
    }).pipe(Effect.provide(TestHost.layer())),
  )
})

/*
 * ⚛️ `render(<ActionGroupContext value={…}><ActionButton /></ActionGroupContext>)`. In a `Scene` no
 *    group stands above the button, and `shared` hands it a value as if one did.
 */
describe('ActionButton', () => {
  it.effect('says all and works where no group stands above it', () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(ActionButton, pinMessage)

      scene.expect(buttons.pinMessage).toHaveText('Pin message')
      scene.expect(buttons.pinMessage).toHaveAttribute('data-compact', false)
      scene.expect(buttons.pinMessage).toBeDisabled(false)
    }),
  )

  it.effect('says less in a compact group, and keeps its whole name', () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(ActionButton, pinMessage)

      scene.shared(ActionGroup, { isCompact: true, isDisabled: false })

      scene.expect(buttons.pinMessage).toHaveText('Pin')
      scene.expect(buttons.pinMessage).toHaveAttribute('data-compact', '')
    }),
  )

  it.effect('is off in a group that says so', () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(ActionButton, pinMessage)

      scene.shared(ActionGroup, { isCompact: false, isDisabled: true })

      scene.expect(buttons.pinMessage).toBeDisabled()
    }),
  )
})

describe('ChatActions', () => {
  it.effect("shortens the message's button, and not the chat's", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatActionsCases.unlocked)

      yield* play.expect(buttons.pinMessage).toHaveText('Pin')
      yield* play.expect(buttons.pinChat).toHaveText('Pin chat')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('turns both pins off once the user locks the chat, and keeps its message', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatActionsCases.unlocked)

      yield* play.click(buttons.lock)

      yield* play.expect(buttons.pinMessage).toBeDisabled()
      yield* play.expect(buttons.pinChat).toBeDisabled()
      yield* play.expect(Locator.text('A Layer is a recipe')).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('unlocks a locked chat, and keeps what is pinned', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatActionsCases.locked)

      yield* play.click(buttons.unlock)

      yield* play.expect(buttons.lock).toExist()
      yield* play.expect(buttons.pinChat).toBeDisabled(false)
      yield* play.expect(buttons.unpinMessage).toBeDisabled(false)
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect.each([
    {
      after: { isChatPinned: false, isLocked: false, isMessagePinned: true },
      before: ChatActionsCases.unlocked,
      clicked: buttons.pinMessage,
      name: 'pins the message',
      offered: buttons.unpinMessage,
    },
    {
      after: { isChatPinned: true, isLocked: false, isMessagePinned: false },
      before: ChatActionsCases.unlocked,
      clicked: buttons.pinChat,
      name: 'pins the chat',
      offered: buttons.unpinChat,
    },
    {
      after: { isChatPinned: true, isLocked: false, isMessagePinned: false },
      before: ChatActionsCases.pinned,
      clicked: buttons.unpinMessage,
      name: 'unpins the message',
      offered: buttons.pinMessage,
    },
    {
      after: { isChatPinned: false, isLocked: false, isMessagePinned: true },
      before: ChatActionsCases.pinned,
      clicked: buttons.unpinChat,
      name: 'unpins the chat',
      offered: buttons.pinChat,
    },
  ])('$name alone, and offers the way back', ({ after, before, clicked, offered }) =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(before)

      yield* play.click(clicked)

      assert.deepStrictEqual(play.root.model(), after)
      yield* play.expect(offered).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  // By the class, as the test host applies no CSS: the look itself is only on the page.
  it.effect("stands the lock's button in the header, which quiets it", () =>
    Effect.gen(function* () {
      const header = Locator.className('chat-actions__header')
      const button = Locator.className('action-button').pipe(Locator.inside(header))

      const play = yield* HtmlPlay.fromCase(ChatActionsCases.unlocked)

      yield* play.expect(button).toHaveText('Lock chat')
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
