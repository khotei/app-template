import { type Array as Arr, Effect, Option, Stream } from 'effect'
import { Case } from 'effect/ui/testing'

import { Course, type Lesson } from '#ui-learning/site/course'
import { GetLessonFiles, type LessonFile, LessonFilesError } from '#ui-learning/site/lesson-files'
import { LessonPageNoDeps } from '#ui-learning/site/lesson-page'

const getProps = (folder: string) => ({
  lesson: Option.getOrThrow(Course.find(folder)),
  lessonOrigin: 'http://lesson.localhost',
})

const chatRow = {
  path: 'chat-row.ts',
  text: "import { Html } from 'effect/ui/html' // `ui/View.ts › Child`",
}

const files: Arr.NonEmptyReadonlyArray<LessonFile> = [
  { path: '__tests__/chat-row.test.ts', text: "describe('ChatRow', () => {})" },
  { path: 'chat-list.css', text: '.chat-list {}' },
  { path: 'chat-list.ts', text: '// STEP 4' },
  chatRow,
]

/**
 * A lesson's page by what the disk holds, `/__workbench/LessonPage/<key>`. No server is at the
 * origin these give, so in the workbench a frame stays empty.
 */
export const LessonPageCases = Case.make(LessonPageNoDeps, {
  live: {
    layer: GetLessonFiles.toLayer(() => Stream.succeed(files)),
    props: getProps('l03-children'),
  },
  loading: { layer: GetLessonFiles.toLayer(() => Stream.never), props: getProps('l03-children') },
  ownServer: {
    layer: GetLessonFiles.toLayer(() => Stream.succeed([{ path: 'next.ts', text: 'next' }])),
    props: {
      lesson: {
        answer: 'Here.',
        examples: [],
        folder: 'l21-next',
        guide: [],
        main: 'next.ts',
        ownServer: 'make next',
        question: 'What?',
        title: 'Next',
      } satisfies Lesson,
      lessonOrigin: 'http://lesson.localhost',
    },
  },
  picked: {
    layer: GetLessonFiles.toLayer(() => Stream.succeed(files)),
    model: { picked: Option.some('chat-list.ts') },
    props: getProps('l03-children'),
  },
  // The picked file goes after a second, as in an editor's rename.
  renamed: {
    layer: GetLessonFiles.toLayer(() =>
      Stream.concat(
        Stream.succeed(files),
        Stream.fromEffect(Effect.delay(Effect.succeed([chatRow] as const), '1 second')),
      ),
    ),
    model: { picked: Option.some('chat-list.ts') },
    props: getProps('l03-children'),
  },
  unavailable: {
    layer: GetLessonFiles.toLayer(() =>
      Stream.fail(new LessonFilesError({ cause: 'refused', folder: 'l03-children' })),
    ),
    props: getProps('l03-children'),
  },
})
