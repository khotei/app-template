import { Array as Arr, Effect, Option, Stream } from 'effect'
import { Case } from 'effect/ui/testing'

import { Course, type Lesson } from '#ui-learning/site/course'
import {
  GetLessonFiles,
  type LessonCode,
  type LessonFile,
  LessonFilesError,
} from '#ui-learning/site/lesson-files'
import { LessonPageNoDeps } from '#ui-learning/site/lesson-page'

const getProps = (folder: string) => ({
  lesson: Option.getOrThrow(Course.find(folder)),
  lessonOrigin: 'http://lesson.localhost',
})

/** A file as the dev server sends it, each line in one piece. */
const toFile = (path: string, text: string): LessonFile => ({
  lines: Arr.map(text.split('\n'), (line) => [{ color: '#59636e', text: line }]),
  path,
})

const chatRow = toFile('chat-row.ts', '/*\n * STEP 1. The row: one line.\n */')

/** Fixture: what the dev server finds in a lesson that cites nothing and has no case. */
export const nothingFound = {
  api: [],
  cases: [],
  excerpts: [],
  sources: [],
} satisfies Omit<LessonCode, 'files'>

const code: LessonCode = {
  api: ['api/chat.http.ts'],
  cases: ['ChatRow/renaming', 'ChatRow/resting'],
  excerpts: [
    {
      caption: 'Equal props, `ui/internal/kernel.ts:1770`, and `ui/View.ts:562`.',
      cited: 1770,
      first: 1770,
      lines: [[{ color: '#cf222e', text: 'export const pairs' }]],
      path: 'ui/internal/kernel.ts',
    },
    {
      caption: 'Equal props, `ui/internal/kernel.ts:1770`, and `ui/View.ts:562`.',
      cited: 562,
      first: 561,
      lines: [[{ color: '#1f2328', text: '): void => {' }], [{ color: '#cf222e', text: '  if' }]],
      path: 'ui/View.ts',
    },
  ],
  files: [
    toFile('__tests__/chat-row.test.ts', "describe('ChatRow', () => {})"),
    toFile('chat-list.css', '.chat-list {}'),
    toFile('chat-list.ts', '// the list'),
    chatRow,
  ],
  sources: [{ names: ['Child'], path: 'ui/View.ts' }],
}

/**
 * A lesson's page by what the disk holds, `/__workbench/LessonPage/<key>`. No server is at the
 * origin these give, so in the workbench a frame stays empty.
 */
export const LessonPageCases = Case.make(LessonPageNoDeps, {
  live: {
    layer: GetLessonFiles.toLayer(() => Stream.succeed(code)),
    props: getProps('l03-children'),
  },
  loading: { layer: GetLessonFiles.toLayer(() => Stream.never), props: getProps('l03-children') },
  ownServer: {
    layer: GetLessonFiles.toLayer(() =>
      Stream.succeed({ ...nothingFound, files: [toFile('next.ts', 'next')] }),
    ),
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
    layer: GetLessonFiles.toLayer(() => Stream.succeed(code)),
    model: { caseName: Option.none(), copied: Option.none(), picked: Option.some('chat-list.ts') },
    props: getProps('l03-children'),
  },
  // The picked file goes after a second, as in an editor's rename.
  renamed: {
    layer: GetLessonFiles.toLayer(() =>
      Stream.concat(
        Stream.succeed(code),
        Stream.fromEffect(
          Effect.delay(Effect.succeed({ ...code, files: [chatRow] as const }), '1 second'),
        ),
      ),
    ),
    model: { caseName: Option.none(), copied: Option.none(), picked: Option.some('chat-list.ts') },
    props: getProps('l03-children'),
  },
  unavailable: {
    layer: GetLessonFiles.toLayer(() =>
      Stream.fail(new LessonFilesError({ cause: 'refused', folder: 'l03-children' })),
    ),
    props: getProps('l03-children'),
  },
})
