// Lesson 12 teaches the query. This one reads a stream, which no lesson does.
import { Context, Effect, Queue, Schema, Stream } from 'effect'
import { HttpClient, HttpClientResponse } from 'effect/http'
import { Query } from 'effect/ui'

import { lessonFilesPath, savedEvent } from '#ui-learning/site/lesson-address'

/** Lines of code, each cut into pieces of one colour. The dev server colours them, never the page. */
const CodeLines = Schema.Array(
  Schema.Array(Schema.Struct({ color: Schema.String, text: Schema.String })),
)
export type CodeLines = typeof CodeLines.Type

/** One file of a lesson, its path from the lesson's folder. */
const LessonFile = Schema.Struct({ lines: CodeLines, path: Schema.String })
export type LessonFile = typeof LessonFile.Type

/** A few lines of the library's source, around the one that a sentence of the lesson speaks of. */
const Excerpt = Schema.Struct({
  caption: Schema.String,
  /** The numbers, in the file, of the line it speaks of and of the first one here. */
  cited: Schema.Number,
  first: Schema.Number,
  lines: CodeLines,
  path: Schema.String,
})
export type Excerpt = typeof Excerpt.Type

/** A file of the library that the lesson cites and no excerpt shows, with the names it cites there. */
const Source = Schema.Struct({ names: Schema.Array(Schema.String), path: Schema.String })
export type Source = typeof Source.Type

export const LessonCode = Schema.Struct({
  /** The files of the lessons' api that the lesson imports, from `apps/ui-learning/`. */
  api: Schema.Array(Schema.String),
  /** The lesson's cases, `<Component>/<key>`, each at that path of the workbench. */
  cases: Schema.Array(Schema.String),
  excerpts: Schema.Array(Excerpt),
  files: Schema.NonEmptyArray(LessonFile),
  sources: Schema.Array(Source),
})
export type LessonCode = typeof LessonCode.Type

export class LessonFilesError extends Schema.TaggedError<LessonFilesError>()('LessonFilesError', {
  cause: Schema.Defect(),
  folder: Schema.String,
}) {
  override get message() {
    return `no files of the lesson ${this.folder}`
  }
}

/**
 * An element for each save, told by Vite. Never one outside its dev server, as in a test, so only
 * the page shows that a save is heard.
 */
export const Saves = Context.Reference<Stream.Stream<void>>(
  '@app-template/apps/ui-learning/site/Saves',
  {
    defaultValue: () =>
      Stream.callback((queue) =>
        Effect.acquireRelease(
          Effect.sync(() => {
            const report = () => Queue.offerUnsafe(queue, undefined)
            import.meta.hot?.on(savedEvent, report)
            return report
          }),
          (report) => Effect.sync(() => import.meta.hot?.off(savedEvent, report)),
        ),
      ),
  },
)

/**
 * A lesson's code: its files as they stand on the disk, with the excerpts, sources, cases and api
 * names that the site finds in them, and again after each save.
 *
 * They come by a request, not by an `import` of `ask-box.ts?raw`: Vite would then take the file for
 * a part of the site and reload every open page on its save, where the devtools swap a component in
 * place.
 */
export class GetLessonCode extends Query.StreamService<GetLessonCode>()(
  '@app-template/apps/ui-learning/site/GetLessonCode',
  {
    args: { folder: Schema.String },
    error: LessonFilesError,
    success: LessonCode,
  },
) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = HttpClient.filterStatusOk(yield* HttpClient.HttpClient)
      const saves = yield* Saves
      const scope = yield* Effect.scope
      return ({ folder }) =>
        // Both at once: a save is heard while the first answer is on its way.
        Stream.merge(Stream.succeed(undefined), saves).pipe(
          Stream.mapEffect(() =>
            client.get(`${lessonFilesPath}/${folder}`).pipe(
              Effect.flatMap(HttpClientResponse.schemaBodyJson(LessonCode)),
              Effect.mapError((cause) => new LessonFilesError({ cause, folder })),
            ),
          ),
          // A failure closes the stream, so the next save opens it again.
          Stream.tapError(() =>
            Stream.runHead(saves).pipe(
              Effect.andThen(GetLessonCode.invalidate({ folder })),
              Effect.forkIn(scope),
            ),
          ),
        )
    }),
  )
}
