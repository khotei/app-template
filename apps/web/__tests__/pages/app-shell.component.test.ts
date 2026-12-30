import { describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { HtmlLocator, HtmlScene } from 'effect/ui/html/testing'
import { Locator } from 'effect/ui/testing'

import { chatId } from '@app-template/ui/chat/testing'

import { AppShell } from '#pages/app-shell.component'
import { PagesRoute } from '#pages/pages.route'

const openShell = (route: typeof PagesRoute.Type) =>
  HtmlScene.make(AppShell, { route }, { slots: (h) => ({ page: h.p.children('The page') }) })

const chat = PagesRoute.Chat({ params: { chatId } })
const home = PagesRoute.Home()

const inPanel = Locator.inside(HtmlLocator.role('navigation', { name: 'Chats' }))
const close = HtmlLocator.role('button', { name: 'Close the chat list' }).pipe(inPanel)
const open = HtmlLocator.role('button', { name: 'Open the chat list' }).pipe(inPanel)

describe('AppShell', () => {
  it.effect.each([
    { expanded: 'false', name: 'a rail on the home page', on: home, shown: open },
    { expanded: 'true', name: 'open beside a chat', on: chat, shown: close },
  ])('has the side panel $name', ({ expanded, on, shown }) =>
    Effect.gen(function* () {
      const scene = yield* openShell(on)

      scene.expect(shown).toHaveAttribute('aria-expanded', expanded)
    }),
  )

  it.effect.each([
    { back: close, name: 'opens and narrows', on: home, press: open },
    { back: open, name: 'narrows and opens', on: chat, press: close },
  ])('$name the side panel by its button', ({ back, on, press }) =>
    Effect.gen(function* () {
      const scene = yield* openShell(on)

      scene.click(press).click(back).expect(press).toHaveCount(1)
    }),
  )

  it.effect("gives the side panel's button the focus of a drawer that closes", () =>
    Effect.gen(function* () {
      const scene = yield* openShell(home)

      scene.expect(open).toHaveAttribute('data-final-focus', /./)
    }),
  )
})
