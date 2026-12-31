import { describe, it } from '@effect/vitest'
import { Effect, Schema } from 'effect'
import { UiSchema } from 'effect/ui'
import { Html, HtmlMount } from 'effect/ui/html'
import { HtmlLocator, HtmlScene } from 'effect/ui/html/testing'
import { Locator } from 'effect/ui/testing'

import { LoadMore } from '#web-kit/elements/load-more/load-more.view'

const texts = { failed: 'Orders could not be read.', loading: 'Loading…', retry: 'Try again' }

const LoadMoreTestMessage = UiSchema.TaggedEnum({ ClickedRetry: {}, Reached: {} })

/** A component that draws the end of a list and tells which message came last. */
const openEnd = (state: 'end' | 'failed' | 'idle' | 'loading') =>
  HtmlScene.make(
    Html.component({
      message: LoadMoreTestMessage,
      model: Schema.Struct({ last: Schema.String }),
      name: 'LoadMoreTest',
    }).make({
      init: () => ({ last: 'none' }),
      update: {
        ClickedRetry: ($) => $.set({ last: 'retry' }),
        Reached: ($) => $.set({ last: 'reach' }),
      },
      view: (h, { last }) =>
        h.div.children(
          h.output.children(last),
          LoadMore(h, {
            onReach: LoadMoreTestMessage.Reached(),
            onRetry: LoadMoreTestMessage.ClickedRetry(),
            state,
            texts,
          }),
        ),
    }),
    {},
  )

const last = Locator.tag('output')
const loading = HtmlLocator.role('status', { name: texts.loading })
const region = Locator.tag('p').pipe(Locator.and(HtmlLocator.role('status')))
const retry = HtmlLocator.role('button', { name: texts.retry })

describe('LoadMore', () => {
  it.effect.each([
    { expected: 'reach', name: 'asks for a page as its end comes near', onScreen: true },
    { expected: 'none', name: 'asks for none while its end is far', onScreen: false },
  ])('$name', ({ expected, onScreen }) =>
    Effect.gen(function* () {
      const scene = yield* openEnd('idle')

      scene.mounted(HtmlMount.OnScreen, onScreen).expect(last).toHaveText(expected)
    }),
  )

  it.effect.each([
    { buttons: 0, said: '', spinners: 0, state: 'end' as const },
    { buttons: 1, said: texts.failed, spinners: 0, state: 'failed' as const },
    { buttons: 0, said: '', spinners: 1, state: 'loading' as const },
  ])('asks for nothing by itself at $state, and shows it', ({ buttons, said, spinners, state }) =>
    Effect.gen(function* () {
      const scene = yield* openEnd(state)

      scene
        .expect(region)
        .toHaveText(said)
        .expect(loading)
        .toHaveCount(spinners)
        .expect(retry)
        .toHaveCount(buttons)
    }),
  )

  it.effect('asks again by its button', () =>
    Effect.gen(function* () {
      const scene = yield* openEnd('failed')

      scene.click(retry).expect(last).toHaveText('retry')
    }),
  )
})
