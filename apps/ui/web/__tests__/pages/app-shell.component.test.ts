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
  it.effect('has the side panel narrow on the home page, and open beside a chat', () =>
    Effect.gen(function* () {
      const onHome = yield* openShell(home)
      const inChat = yield* openShell(chat)

      onHome.expect(open).toHaveAttribute('aria-expanded', 'false')
      inChat.expect(close).toHaveAttribute('aria-expanded', 'true')
    }),
  )

  it.effect('opens and narrows the side panel by its button, whatever the page had', () =>
    Effect.gen(function* () {
      const scene = yield* openShell(home)

      scene
        .click(open)
        .expect(close)
        .toHaveAttribute('aria-expanded', 'true')
        .click(close)
        .expect(open)
        .toHaveAttribute('aria-expanded', 'false')
    }),
  )
})
