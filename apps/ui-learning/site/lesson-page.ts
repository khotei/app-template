import { Array as Arr, Option, Order, Schema, String as Str } from 'effect'
import { AsyncResult } from 'effect/reactivity'
import { Component, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { Tabs } from 'effect/ui/kit'

import { CodeText } from '#ui-learning/site/code-text'
import { Lesson } from '#ui-learning/site/course'
import { GetLessonFiles, type LessonFile } from '#ui-learning/site/lesson-files'
import { References } from '#ui-learning/site/references'

export const LessonPageModel = Schema.Struct({
  /** The path of the file the user picked. Until then, and once it is gone, the first one shows. */
  picked: Schema.Option(Schema.String),
})

export const LessonPageMessage = UiSchema.TaggedEnum({ PickedFile: { path: Schema.String } })

type H = Html.H<typeof LessonPageMessage.Type>

const getFolder = ({ folder }: Lesson) => `apps/ui-learning/${folder}`

const readingOrder = (main: string) =>
  Order.mapInput(Order.Number, ({ path }: LessonFile) => {
    if (path === main) return 0
    return Str.startsWith('__tests__/')(path) ? 2 : 1
  })

const Commands = (h: H, lesson: Lesson) =>
  h.dl.children(
    h.dt.children('Edit'),
    h.dd.children(h.code.children(`nvim ${getFolder(lesson)}/${lesson.main}`)),
    h.dt.children('Test'),
    h.dd.children(h.code.children(`bun --bun vitest run --project unit ${getFolder(lesson)}`)),
    lesson.ownServer === undefined
      ? null
      : [h.dt.children('Run'), h.dd.children(h.code.children(lesson.ownServer))],
  )

const Links = (h: H, { folder, ownServer }: Lesson) =>
  h.p.children(
    ownServer === undefined
      ? h.a
          .attrs({ href: `/${folder}`, target: '_blank' })
          .children('Open the lesson alone, with the devtools')
      : null,
    h.a.attrs({ href: '/__workbench/', target: '_blank' }).children('Open the workbench'),
  )

/*
 * The lesson runs at its own address, in a frame, so that what its comments say of a save and of
 * the focus stays true. `site/main.ts` says why the frame has its own origin.
 */
const Live = (h: H, { folder, ownServer, title }: Lesson, origin: string) =>
  ownServer === undefined
    ? h.iframe.attrs({ src: `${origin}/${folder}`, title: `${title}, live` })
    : h.p
        .class('lesson__note')
        .children(
          `This lesson has a server of its own, so it is not live here. Run the command above, then open /${folder} at the address it prints.`,
        )

const Code = (h: H, files: Arr.NonEmptyReadonlyArray<LessonFile>, shown: LessonFile) =>
  Tabs(h, {
    onEmit: { Selected: ({ value }) => LessonPageMessage.PickedFile({ path: value }) },
    props: {
      activateOnFocus: true,
      tabs: Arr.map(files, ({ path }) => ({ value: path })),
      value: shown.path,
    },
    view: (tabs) =>
      tabs.root(h.div.class('lesson__code')).children(
        tabs
          .list(h.div.attr('aria-label', 'Files'))
          .children(
            Arr.map(files, ({ path }) =>
              tabs
                .tab({ element: h.button.key(path), value: path })
                .children(Str.replace(/^__tests__\/(testing\/)?/, '')(path)),
            ),
          ),
        // By its file, so that another one starts at its top.
        tabs
          .panel({ element: h.pre.key(shown.path), value: shown.path })
          ?.children(
            Arr.map(CodeText.split(shown.text), ({ kind, text }) =>
              h.span.attr('data-kind', kind).children(text),
            ),
          ),
      ),
  })

/** One lesson: its question, the lesson live beside its code, and where to read on. */
export const LessonPageNoDeps = Html.component({
  message: LessonPageMessage,
  model: LessonPageModel,
  name: 'LessonPage',
  props: Schema.Struct({ lesson: Lesson, lessonOrigin: Schema.String }),
  queries: {
    files: { args: ({ props }) => ({ folder: props.lesson.folder }), query: GetLessonFiles },
  },
}).make({
  init: () => ({ picked: Option.none() }),

  update: { PickedFile: ($, { path }) => $.set({ picked: Option.some(path) }) },

  view: (h, { picked }) => {
    const { lesson, lessonOrigin } = h.props
    const read = AsyncResult.getOrElse(h.queries.files, (): ReadonlyArray<LessonFile> => [])
    const code = Arr.join(
      Arr.map(read, ({ text }) => text),
      '\n',
    )
    return h.article.class('lesson').children(
      h.h1.children(lesson.question),
      h.details.children(h.summary.children('Show the answer'), h.p.children(lesson.answer)),
      h.div.class('lesson__bench').children(
        h.div
          .class('lesson__live')
          .children(Commands(h, lesson), Links(h, lesson), Live(h, lesson, lessonOrigin)),
        AsyncResult.match(h.queries.files, {
          onFailure: () =>
            h.p
              .attr('role', 'alert')
              .children(
                'The files cannot be read. Run make ui-learning-dev, then reload the page.',
              ),
          onInitial: () => h.p.children('Reading the files…'),
          onSuccess: ({ value }) => {
            const files = Arr.sort(value, readingOrder(lesson.main))
            const shown = Arr.findFirst(files, ({ path }) => Option.contains(picked, path))
            return Code(
              h,
              files,
              Option.getOrElse(shown, () => files[0]),
            )
          },
        }),
      ),
      References(h, lesson, code),
    )
  },
})

export const LessonPage = Component.provide(LessonPageNoDeps, GetLessonFiles.layer)
