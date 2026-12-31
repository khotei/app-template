import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Result, Schema } from 'effect'
import { Html, MarkdownParser } from 'effect/ui/html'
import { HtmlLocator, HtmlScene } from 'effect/ui/html/testing'
import { Locator, Scene } from 'effect/ui/testing'

import { CopyButton } from '#web-kit/elements/copy-button/copy-button.component'
import { Prose } from '#web-kit/elements/prose/prose.view'

const imageUrl = 'https://images.test/lisbon.png'

/** The innermost elements that hold a text. */
const anyText = Locator.text(/./)
const image = Locator.tag('img')
const link = HtmlLocator.role('link')

/** A component that draws `markdown` and nothing else, as a view has no scene of its own. */
const openProse = (markdown: string) =>
  HtmlScene.make(
    Html.component({
      message: Schema.Never,
      model: Schema.Struct({}),
      name: 'ProseTest',
    }).make({
      init: () => ({}),
      update: ($) => $.model,
      view: (h) =>
        Prose(h, Result.getOrThrow(MarkdownParser.parseMarkdown(markdown)), { key: 'test' }),
    }),
    {},
  )

describe('Prose', () => {
  it.effect.each([
    { markdown: `![Lisbon](${imageUrl})`, name: 'its description', said: 'Lisbon' },
    { markdown: `![](${imageUrl})`, name: 'its address where it has none', said: imageUrl },
    {
      markdown: `![Lisbon][photo]\n\n[photo]: ${imageUrl}`,
      name: 'its description where its address stands apart',
      said: 'Lisbon',
    },
  ])('loads no image, and says $name', ({ markdown, said }) =>
    Effect.gen(function* () {
      const scene = yield* openProse(markdown)

      scene.expect(image).toBeAbsent().expect(link).toBeAbsent().expect(anyText).toHaveText(said)
    }),
  )

  it.effect('draws a linked image as the one link around it', () =>
    Effect.gen(function* () {
      const scene = yield* openProse(`[![Lisbon](${imageUrl})](https://lisbon.test)`)

      scene
        .expect(image)
        .toBeAbsent()
        .expect(link)
        .toHaveText('Lisbon')
        .expect(link)
        .toHaveAttribute('href', 'https://lisbon.test')
    }),
  )

  it.effect('opens a link in a tab of its own, which learns nothing of the page', () =>
    Effect.gen(function* () {
      const scene = yield* openProse('[Lisbon](https://lisbon.test)')

      scene
        .expect(link)
        .toHaveAttribute('target', '_blank')
        .expect(link)
        .toHaveAttribute('rel', 'noreferrer')
    }),
  )

  it.effect("shows a link's title", () =>
    Effect.gen(function* () {
      const scene = yield* openProse('[Lisbon](https://lisbon.test "The city")')

      scene.expect(link).toHaveAttribute('title', 'The city')
    }),
  )

  it.effect.each([{ url: 'src/index.ts' }, { url: '#setup' }, { url: 'docs.example.com/x' }])(
    'draws a link to $url as its text, as it names no site',
    ({ url }) =>
      Effect.gen(function* () {
        const scene = yield* openProse(`[Lisbon](${url})`)

        scene.expect(link).toBeAbsent().expect(anyText).toHaveText('Lisbon')
      }),
  )

  it.effect.each([
    { element: HtmlLocator.role('heading', { level: 3 }), markdown: '### Lisbon' },
    { element: HtmlLocator.role('checkbox', { checked: true }), markdown: '- [x] Lisbon' },
    { element: HtmlLocator.role('checkbox', { checked: false }), markdown: '- [ ] Lisbon' },
  ])('draws $markdown as what it says it is', ({ element, markdown }) =>
    Effect.gen(function* () {
      const scene = yield* openProse(markdown)

      scene.expect(element).toHaveCount(1)
    }),
  )

  it.effect('numbers a list from the number it starts with', () =>
    Effect.gen(function* () {
      const scene = yield* openProse('3. Lisbon')

      scene.expect(HtmlLocator.role('list')).toHaveAttribute('start', '3')
    }),
  )

  it.effect('copies each of two code blocks by a button of its own', () =>
    Effect.gen(function* () {
      const scene = yield* openProse('```ts\nconst a = 1\n```\n\n```\nplain\n```')

      assert.deepStrictEqual(
        Arr.map(Scene.children(scene.view, CopyButton), ({ key, props }) => ({ key, props })),
        [
          { key: 'test:0', props: { label: 'Copy', text: 'const a = 1' } },
          { key: 'test:1', props: { label: 'Copy', text: 'plain' } },
        ],
      )
    }),
  )

  it.effect('puts no word over a code block that names no language', () =>
    Effect.gen(function* () {
      const scene = yield* openProse('```\nplain\n```')

      scene.expect(anyText).toHaveText('plain')
    }),
  )
})
