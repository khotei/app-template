// Lesson 12 teaches the query on the page, lesson 2 the Command, lesson 9 the kit part.
import { Array as Arr, Cause, Effect, Option, Order, Schema, String as Str } from 'effect'
import { AsyncResult } from 'effect/reactivity'
import { Command, Component, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { Tabs } from 'effect/ui/kit'

import { Lines } from '#ui-learning/site/code-lines'
import { CodeText } from '#ui-learning/site/code-text'
import { Lesson } from '#ui-learning/site/course'
import { appFolder } from '#ui-learning/site/lesson-address'
import { GetLessonFiles, type LessonFile } from '#ui-learning/site/lesson-files'
import { References } from '#ui-learning/site/references'

export const LessonPageModel = Schema.Struct({
  /** The workbench's case in the frame. Without one, the lesson itself. */
  caseName: Schema.Option(Schema.String),
  /** The command that was copied last. */
  copied: Schema.Option(Schema.String),
  /** The path of the file the user picked. Until then, and once it is gone, the first one shows. */
  picked: Schema.Option(Schema.String),
})

export const LessonPageMessage = UiSchema.TaggedEnum({
  ClickedCopy: { text: Schema.String },
  CopiedCommand: { text: Schema.String },
  PickedCase: { name: Schema.String },
  PickedFile: { path: Schema.String },
})

type H = Html.H<typeof LessonPageMessage.Type>

const CopyText = Command.make(
  '@app-template/apps/ui-learning/site/CopyText',
  { args: { text: Schema.String } },
  ({ text }) =>
    Effect.tryPromise({
      catch: (cause) => new Cause.UnknownError(cause),
      try: () => navigator.clipboard.writeText(text),
    }).pipe(
      Effect.as(LessonPageMessage.CopiedCommand({ text })),
      // A browser may refuse, and then the button says "Copy".
      Effect.catch((error) =>
        Effect.as(Effect.logWarning('copy refused', Cause.fail(error)), Component.noop),
      ),
    ),
)

const buildFolderPath = ({ folder }: Lesson) => `${appFolder}${folder}`

// The code before its look, as most lessons ask to read them.
const buildReadingOrder = (main: string) =>
  Order.mapInput(Order.Number, ({ path }: LessonFile) => {
    if (path === main) return 0
    if (Str.startsWith('__tests__/')(path)) return 3
    return Str.endsWith('.css')(path) ? 2 : 1
  })

interface CommandsOptions {
  readonly copied: Option.Option<string>
  readonly edited: string
}

const Commands = (h: H, lesson: Lesson, { copied, edited }: CommandsOptions) => {
  const Row = (name: 'Edit' | 'Run' | 'Test', text: string) => {
    const label = Option.contains(copied, text) ? 'Copied' : 'Copy'
    return [
      h.dt.children(name),
      h.dd.children(
        h.code.children(text),
        h.button
          .attr('aria-label', `${label} the command ${name}`)
          .on('click', LessonPageMessage.ClickedCopy({ text }))
          .children(label),
      ),
    ]
  }
  return h.dl.children(
    Row('Edit', `nvim ${buildFolderPath(lesson)}/${edited}`),
    Row('Test', `bun --bun vitest run --project unit ${buildFolderPath(lesson)}`),
    lesson.ownServer === undefined ? null : Row('Run', lesson.ownServer),
  )
}

const workbenchPath = '/__workbench/'

const Links = (h: H, { folder, ownServer }: Lesson) =>
  h.p.children(
    ownServer === undefined
      ? h.a
          .attrs({ href: `/${folder}`, target: '_blank' })
          .children('Open the lesson alone, with the devtools')
      : null,
    h.a.attrs({ href: workbenchPath, target: '_blank' }).children('Open the workbench'),
  )

/*
 * The lesson runs at its own address, in a frame, so that what its comments say of a save and of
 * the focus stays true. `site/main.ts` says why the frame has its own origin.
 */
const Live = (h: H, { folder, ownServer, title }: Lesson, address: string) =>
  ownServer === undefined
    ? // By its address, as a frame that is sent to another one adds a step to the page's history.
      h.iframe.key(address).attrs({ src: address, title: `${title}, live` })
    : h.p
        .class('lesson__note')
        .children(
          `This lesson has a server of its own, so it is not live here. Run the command above, then open /${folder} at the address it prints.`,
        )

/** What the `id` of a line of the code begins with, before its number. */
const lineAnchor = 'line-'

// A row over the code: its links move the code and the page to the step's line.
const Outline = (h: H, { lines }: LessonFile) => {
  const steps = CodeText.findSteps(lines)
  return Arr.isReadonlyArrayNonEmpty(steps)
    ? h.nav
        .class('lesson__steps')
        .attr('aria-label', 'Steps of this file')
        .children(
          Arr.map(steps, ({ line, title }) =>
            h.a.attr('href', `#${lineAnchor}${line}`).children(title),
          ),
        )
    : null
}

const Cases = (h: H, names: ReadonlyArray<string>, shown: Option.Option<string>) =>
  h.label.class('lesson__cases').children(
    'Shown',
    h.select
      .value(Option.getOrElse(shown, () => ''))
      .on('change', ({ value }) => LessonPageMessage.PickedCase({ name: value }))
      .children(
        h.option.attr('value', '').children('The lesson'),
        Arr.map(names, (name) => h.option.attr('value', name).children(name)),
      ),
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
                .tab({ element: h.button, value: path })
                .children(Str.replace(/^__tests__\/(testing\/)?/, '')(path)),
            ),
          ),
        Outline(h, shown),
        // The kit keys it by its value, so another file starts at its top.
        tabs
          .panel({ element: h.pre, value: shown.path })
          ?.children(Lines(h, shown.lines, { anchor: lineAnchor })),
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
  init: () => ({ caseName: Option.none(), copied: Option.none(), picked: Option.none() }),

  update: {
    ClickedCopy: ($, { text }) => $.evolve({ copied: Option.none() }).run(CopyText.make({ text })),
    CopiedCommand: ($, { text }) => $.evolve({ copied: Option.some(text) }),
    PickedCase: ($, { name }) =>
      $.evolve({ caseName: Option.liftPredicate(name, (text) => Str.isNonEmpty(text)) }),
    PickedFile: ($, { path }) => $.evolve({ picked: Option.some(path) }),
  },

  view: (h, { caseName, copied, picked }) => {
    const { lesson, lessonOrigin } = h.props
    const read = AsyncResult.value(h.queries.files)
    const cases = Option.match(read, { onNone: () => [], onSome: (code) => code.cases })
    const shown = Option.flatMap(read, ({ files }) =>
      Arr.findFirst(files, ({ path }) => Option.contains(picked, path)),
    )
    const edited = Option.match(shown, { onNone: () => lesson.main, onSome: ({ path }) => path })
    const live = Option.match(caseName, {
      onNone: () => `/${lesson.folder}`,
      onSome: (name) => `${workbenchPath}${name}`,
    })
    return h.article.class('lesson').children(
      h.h1.children(lesson.question),
      h.details.children(h.summary.children('Show the answer'), h.p.children(lesson.answer)),
      h.div.class('lesson__bench').children(
        h.div
          .class('lesson__live')
          .children(
            Commands(h, lesson, { copied, edited }),
            Links(h, lesson),
            lesson.ownServer === undefined ? Cases(h, cases, caseName) : null,
            Live(h, lesson, `${lessonOrigin}${live}`),
          ),
        AsyncResult.match(h.queries.files, {
          onFailure: () =>
            h.p
              .attr('role', 'alert')
              .children(
                'The files cannot be read. Check that make ui-learning-dev runs: the next save shows them again.',
              ),
          onInitial: () => h.p.children('Reading the files…'),
          onSuccess: ({ value }) => {
            const files = Arr.sort(value.files, buildReadingOrder(lesson.main))
            return Code(
              h,
              files,
              Option.getOrElse(shown, () => files[0]),
            )
          },
        }),
      ),
      References(
        h,
        lesson,
        Option.getOrElse(read, () => ({ api: [], excerpts: [], sources: [] })),
      ),
    )
  },
})

export const LessonPage = Component.provide(LessonPageNoDeps, GetLessonFiles.layer)
