import { describe, it } from '@effect/vitest'
import { Effect, Latch, Layer, Option, PubSub, Ref, Stream } from 'effect'
import { HttpClient, HttpClientRequest, HttpClientResponse } from 'effect/http'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { TestHost } from 'effect/ui/testing'

import { nothingFound } from '#testing/site/lesson-page.test-fixture'
import { Course } from '#ui-learning/site/course'
import { type LessonCode, Saves } from '#ui-learning/site/lesson-files'
import { LessonPage } from '#ui-learning/site/lesson-page'

const alert = HtmlLocator.role('alert')
const code = HtmlLocator.role('tabpanel')

const toCode = (text: string): LessonCode => ({
  ...nothingFound,
  files: [{ lines: [[{ color: '#1f2328', text }]], path: 'ask-box.ts' }],
})

/** The page over a dev server that answers one URL, with what the disk holds when it is asked. */
const opened = Effect.gen(function* () {
  const disk = yield* Ref.make({ code: toCode('one'), status: 200 })
  const answers = yield* Latch.make(true)
  const saves = yield* PubSub.unbounded<void>()
  const DevServerTest = Layer.succeed(
    HttpClient.HttpClient,
    HttpClient.make((request) =>
      Effect.map(Ref.get(disk), ({ code: answer, status }) =>
        HttpClientResponse.fromWeb(
          request,
          request.url === 'http://localhost/__lesson-files/l01-loop'
            ? Response.json(answer, { status })
            : new Response(null, { status: 404 }),
        ),
      ).pipe(Effect.tap(answers.await)),
    ).pipe(HttpClient.mapRequest(HttpClientRequest.prependUrl('http://localhost'))),
  )
  const open = HtmlPlay.make(LessonPage, {
    lesson: Option.getOrThrow(Course.find('l01-loop')),
    lessonOrigin: 'http://lesson.localhost',
  }).pipe(Effect.provide([DevServerTest, Layer.succeed(Saves, Stream.fromPubSub(saves))]))
  const save = (text: string, status = 200) =>
    Ref.set(disk, { code: toCode(text), status }).pipe(
      Effect.andThen(PubSub.publish(saves, undefined)),
    )
  return { answers, disk, open, save }
})

describe('GetLessonFiles', () => {
  it.effect('reads the files at once, and again after a save', () =>
    Effect.gen(function* () {
      const { disk, open, save } = yield* opened
      const play = yield* open
      yield* play.expect(code).toHaveText('one')

      yield* Ref.update(disk, ({ status }) => ({ code: toCode('unread'), status }))
      yield* play.expect(code).toHaveText('one')
      yield* save('two')

      yield* play.expect(code).toHaveText('two')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('reads again after a save that comes while the first answer is on its way', () =>
    Effect.gen(function* () {
      const { answers, open, save } = yield* opened
      yield* answers.close
      const play = yield* open

      yield* save('two')
      yield* answers.open

      yield* play.expect(code).toHaveText('two')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('fails once the dev server refuses, whatever it sends with that', () =>
    Effect.gen(function* () {
      const { open, save } = yield* opened
      const play = yield* open

      yield* save('two', 503)

      yield* play.expect(alert).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('shows the files again at the first save after a failure', () =>
    Effect.gen(function* () {
      const { open, save } = yield* opened
      const play = yield* open
      yield* save('two', 503)
      yield* save('three', 503)
      yield* play.expect(alert).toExist()

      yield* save('four')

      yield* play.expect(code).toHaveText('four')
      yield* play.expect(alert).toBeAbsent()
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
