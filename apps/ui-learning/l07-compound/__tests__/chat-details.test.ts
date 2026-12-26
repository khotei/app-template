import { assert, describe, it } from '@effect/vitest'
import { Effect, Option } from 'effect'
import { Html } from 'effect/ui/html'
import { HtmlLocator, HtmlPlay, HtmlScene } from 'effect/ui/html/testing'
import { Locator, Story, TestHost } from 'effect/ui/testing'

import { ChatDetailsCases } from '#testing/l07-compound/chat-details.test-fixture'
import { Section, SectionGroup, SectionGroupMessage } from '#ui-learning/l07-compound/chat-details'

const files = {
  panel: HtmlLocator.role('region', { name: 'Files' }),
  trigger: HtmlLocator.role('button', { name: 'Files' }),
}
// A trigger is looked for in a heading: the CSS styles it only there, and a screen reader lists it.
const note = {
  box: HtmlLocator.label('Your note'),
  panel: HtmlLocator.role('region', { name: 'Note' }),
  trigger: HtmlLocator.role('button', { name: 'Note' }).pipe(
    Locator.inside(HtmlLocator.role('heading')),
  ),
}
const pinned = {
  panel: HtmlLocator.role('region', { name: 'Pinned message' }),
  trigger: HtmlLocator.role('button', { name: 'Pinned message' }).pipe(
    Locator.inside(HtmlLocator.role('heading')),
  ),
}

/*
 * ⚛️ `render(<Context.Provider value={…}>…)`. A section alone, with no group around it: a case
 *    gives it the group's value by `scene.shared`, and checks what it sent by `scene.sent`.
 */
const drawSection = HtmlScene.make(
  Section,
  { id: 'files' },
  {
    elements: Html,
    view: (section, h) =>
      h.div.children(
        section.trigger(h.button).children('Files'),
        section.panel(h.div).children('notes.md'),
      ),
  },
)

describe('SectionGroup', () => {
  it.effect.each([
    { name: 'opens a section when none is open', next: Option.some('note'), open: Option.none() },
    {
      name: 'opens a section in place of the open one',
      next: Option.some('note'),
      open: Option.some('files'),
    },
    { name: 'closes the section that is open', next: Option.none(), open: Option.some('note') },
  ])('$name', ({ next, open }) =>
    Effect.gen(function* () {
      const story = yield* Story.make(SectionGroup, {})
      story.given({ open })

      story.send(SectionGroupMessage.ToggledSection({ id: 'note' }))

      assert.deepStrictEqual(story.model, { open: next })
    }),
  )
})

describe('Section', () => {
  it.effect('shows its panel, named by its trigger, while the group says it is open', () =>
    Effect.gen(function* () {
      const scene = yield* drawSection

      scene.shared(SectionGroup, { open: Option.some('files') })

      scene.expect(files.panel).toExist()
      scene.expect(files.trigger).toHaveAttribute('aria-expanded', 'true')
    }),
  )

  it.effect('hides its panel while the group says another is open', () =>
    Effect.gen(function* () {
      const scene = yield* drawSection

      scene.shared(SectionGroup, { open: Option.some('note') })

      scene.expect(files.panel).toBeAbsent()
      scene.expect(files.trigger).toHaveAttribute('aria-expanded', 'false')
    }),
  )

  it.effect('asks the group to toggle it once the user clicks its trigger', () =>
    Effect.gen(function* () {
      const scene = yield* drawSection
      scene.shared(SectionGroup, { open: Option.none() })

      scene.click(files.trigger)

      scene.sent(SectionGroup, SectionGroupMessage.ToggledSection({ id: 'files' }))
    }),
  )

  // A button with no type submits the form it stands in.
  it.effect('makes its trigger a button that submits no form', () =>
    Effect.gen(function* () {
      const scene = yield* drawSection

      scene.shared(SectionGroup, { open: Option.none() })

      scene.expect(files.trigger).toHaveAttribute('type', 'button')
    }),
  )
})

describe('ChatDetails', () => {
  it.effect('closes the first section once the user opens one that another component drew', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatDetailsCases.closed)
      yield* play.click(pinned.trigger)

      yield* play.click(note.trigger)

      yield* play.expect(note.panel).toExist()
      yield* play.expect(pinned.panel).toBeAbsent()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('shows the pinned message once the user opens its section', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatDetailsCases.closed)

      yield* play.click(pinned.trigger)

      yield* play.expect(pinned.panel).toHaveText('A Layer is a recipe for a service.')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('shows the note once the user opens its section', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatDetailsCases.closed)

      yield* play.click(note.trigger)

      yield* play.expect(note.panel).toExist()
      yield* play.expect(note.box).toHaveValue('Read about Layers next.')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('keeps what the user typed while the section is closed', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.fromCase(ChatDetailsCases.closed)
      yield* play.click(note.trigger)
      yield* play.type(note.box, 'Ask about Scope')
      yield* play.click(pinned.trigger)

      yield* play.click(note.trigger)

      yield* play.expect(note.panel).toExist()
      yield* play.expect(note.box).toHaveValue('Ask about Scope')
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
