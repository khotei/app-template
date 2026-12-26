import { describe, it } from '@effect/vitest'
import { Effect, Layer, Option, Queue, Ref, Stream } from 'effect'
import { HttpClient, HttpClientRequest, HttpClientResponse } from 'effect/http'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { TestHost } from 'effect/ui/testing'

import { Course } from '#ui-learning/site/course'
import { type LessonFile, Saves } from '#ui-learning/site/lesson-files'
import { LessonPage } from '#ui-learning/site/lesson-page'

const alert = HtmlLocator.role('alert')
const code = HtmlLocator.role('tabpanel')

/** The page over a dev server that answers one URL, and is stopped while it has no files. */
const opened = Effect.gen(function* () {
  const disk = yield* Ref.make(
    Option.some<ReadonlyArray<LessonFile>>([{ path: 'ask-box.ts', text: 'one' }]),
  )
  const saves = yield* Queue.unbounded<void>()
  const DevServerTest = Layer.succeed(
    HttpClient.HttpClient,
    HttpClient.make((request) =>
      Effect.map(Ref.get(disk), (files) =>
        HttpClientResponse.fromWeb(
          request,
          request.url === 'http://localhost/__lesson-files/l01-loop' && Option.isSome(files)
            ? Response.json(files.value)
            : new Response(null, { status: 503 }),
        ),
      ),
    ).pipe(HttpClient.mapRequest(HttpClientRequest.prependUrl('http://localhost'))),
  )
  const play = yield* HtmlPlay.make(LessonPage, {
    lesson: Option.getOrThrow(Course.find('l01-loop')),
    lessonOrigin: 'http://lesson.localhost',
  }).pipe(Effect.provide([DevServerTest, Layer.succeed(Saves, Stream.fromQueue(saves))]))
  return { disk, play, save: Queue.offer(saves, undefined) }
})

describe('GetLessonFiles', () => {
  it.effect('reads the files at once, and again after a save', () =>
    Effect.gen(function* () {
      const { disk, play, save } = yield* opened
      yield* play.expect(code).toHaveText('one')

      yield* Ref.set(disk, Option.some([{ path: 'ask-box.ts', text: 'two' }]))
      yield* play.expect(code).toHaveText('one')
      yield* save

      yield* play.expect(code).toHaveText('two')
    }).pipe(Effect.provide(TestHost.layer())),
  )

  it.effect('fails once the dev server refuses', () =>
    Effect.gen(function* () {
      const { disk, play, save } = yield* opened

      yield* Ref.set(disk, Option.none())
      yield* save

      yield* play.expect(alert).toExist()
    }).pipe(Effect.provide(TestHost.layer())),
  )
})
