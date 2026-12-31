import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect } from 'effect'
import { HtmlLocator, HtmlScene } from 'effect/ui/html/testing'
import { Locator, Scene } from 'effect/ui/testing'

import { ChatList } from '#features/chat-list'
import { PagesLayout } from '#pages/layout/pages-layout.component'

const openLayout = (sidePanel: 'open' | 'rail') =>
  HtmlScene.make(
    PagesLayout,
    { light: 'main', path: '/', sidePanel },
    { slots: (h) => ({ page: h.p.children('The page') }) },
  )

const inPanel = Locator.inside(HtmlLocator.role('navigation', { name: 'Chats' }))
const close = HtmlLocator.role('button', { name: 'Close the chat list' }).pipe(inPanel)
const open = HtmlLocator.role('button', { name: 'Open the chat list' }).pipe(inPanel)
describe('PagesLayout', () => {
  it.effect.each([
    { expanded: 'false', name: 'a rail for a page that asks for one', on: 'rail', shown: open },
    { expanded: 'true', name: 'open for a page that asks for it', on: 'open', shown: close },
  ] as const)('has the side panel $name', ({ expanded, on, shown }) =>
    Effect.gen(function* () {
      const scene = yield* openLayout(on)

      scene.expect(shown).toHaveAttribute('aria-expanded', expanded)
    }),
  )

  it.effect.each([
    { back: close, name: 'opens and narrows', on: 'rail', press: open },
    { back: open, name: 'narrows and opens', on: 'open', press: close },
  ] as const)('$name the side panel by its button', ({ back, on, press }) =>
    Effect.gen(function* () {
      const scene = yield* openLayout(on)

      scene.click(press).click(back).expect(press).toHaveCount(1)
    }),
  )

  it.effect.each([
    { lists: [], name: 'no list of chats in a rail', on: 'rail' as const },
    {
      lists: [{ key: 'panel 1', props: { path: '/' } }],
      name: 'the list in an open panel',
      on: 'open' as const,
    },
  ])('has $name', ({ lists, on }) =>
    Effect.gen(function* () {
      const scene = yield* openLayout(on)

      assert.deepStrictEqual(
        Arr.map(Scene.children(scene.view, ChatList), ({ key, props }) => ({ key, props })),
        lists,
      )
    }),
  )

  it.effect("gives the side panel's button the focus of a drawer that closes", () =>
    Effect.gen(function* () {
      const scene = yield* openLayout('rail')

      scene.expect(open).toHaveAttribute('data-final-focus', /./)
    }),
  )
})
