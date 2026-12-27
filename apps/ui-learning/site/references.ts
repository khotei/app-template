// Lesson 4 teaches the function that returns markup.
import { Array as Arr, Result, String as Str } from 'effect'
import type { Html } from 'effect/ui/html'

import { Lines } from '#ui-learning/site/code-lines'
import type { Lesson } from '#ui-learning/site/course'
import { appFolder, libraryFolder } from '#ui-learning/site/lesson-address'
import type { Excerpt, LessonCode, Source } from '#ui-learning/site/lesson-files'

/** The release `repos/effect` holds, by its tag. */
export const effectTag = 'effect@4.2.1'

const toUrl = (path: string) => `https://github.com/Effect-TS/effect/blob/${effectTag}/${path}`

const toSources = (paths: ReadonlyArray<string>): ReadonlyArray<Source> =>
  Arr.map(paths, (path) => ({ names: [], path }))

interface GroupOptions {
  /** Ends in `/`, as a source's path goes on from it. */
  readonly folder: string
  readonly sources: ReadonlyArray<Source>
  readonly title: string
}

const Group = <M>(h: Html.H<M>, { folder, sources, title }: GroupOptions) =>
  Arr.isReadonlyArrayNonEmpty(sources)
    ? h.section.children(
        h.h3.children(title),
        h.p.children(`repos/effect/${folder}`),
        h.ul.children(
          Arr.map(sources, ({ names, path }) =>
            h.li.children(
              h.a.attr('href', toUrl(`${folder}${path}`)).children(path),
              Arr.map(names, (name) => h.code.children(name)),
            ),
          ),
        ),
      )
    : null

// The website has a page for each module, and none for an internal one.
const buildApiPages = (cited: ReadonlyArray<Pick<Source, 'path'>>) =>
  Arr.dedupe(
    Arr.filterMap(cited, ({ path }) =>
      Str.includes('/internal/')(path)
        ? Result.failVoid
        : Result.succeed(path.replace(/\.ts$/, '')),
    ),
  )

// The comments write code as Markdown does, between backticks.
const Caption = <M>(h: Html.H<M>, caption: string) =>
  h.p.children(
    Arr.map(caption.split('`'), (part, index) => (index % 2 === 1 ? h.code.children(part) : part)),
  )

/** A sentence of the lesson over the lines it cites, one sentence for all that it cites. */
const Card = <M>(h: Html.H<M>, excerpts: Arr.NonEmptyReadonlyArray<Excerpt>) =>
  h.li.children(
    Caption(h, excerpts[0].caption),
    Arr.map(excerpts, ({ cited, first, lines, path }) =>
      h.figure.children(
        h.figcaption.children(
          h.a
            .attr('href', `${toUrl(`${libraryFolder}${path}`)}#L${cited}`)
            .children(`${path}:${cited}`),
        ),
        h.pre.style({ '--first': `${first}` }).children(Lines(h, lines, { cited: cited - first })),
      ),
    ),
  )

/** Where to read on. A path is the file under `repos/effect`, its link the same file on the web. */
export const References = <M>(
  h: Html.H<M>,
  { examples, guide }: Lesson,
  { api, excerpts, sources }: Pick<LessonCode, 'api' | 'excerpts' | 'sources'>,
) => {
  const apiPages = buildApiPages([...excerpts, ...sources])
  return h.section.class('references').children(
    h.h2.children('Read on'),
    h.div.class('references__groups').children(
      Group(h, { folder: 'ai-docs/src/90_ui/', sources: toSources(guide), title: 'The guide' }),
      Group(h, { folder: 'examples/ui/', sources: toSources(examples), title: 'Example apps' }),
      Group(h, {
        folder: libraryFolder,
        sources,
        title: 'More of the library it cites',
      }),
      Arr.isReadonlyArrayNonEmpty(api)
        ? h.section.children(
            h.h3.children('The lessons’ api, for the editor'),
            h.p.children(appFolder),
            h.ul.children(Arr.map(api, (path) => h.li.children(path))),
          )
        : null,
      Arr.isReadonlyArrayNonEmpty(apiPages)
        ? h.section.children(
            h.h3.children('API pages'),
            h.p.children('effect.website'),
            h.ul.children(
              Arr.map(apiPages, (module) =>
                h.li.children(
                  h.a
                    .attr('href', `https://effect.website/docs/v4/api/effect/${module}`)
                    .children(module),
                ),
              ),
            ),
          )
        : null,
    ),
    Arr.isReadonlyArrayNonEmpty(excerpts)
      ? h.section.class('references__source').children(
          h.h3.children('The library’s source, where the lesson speaks of it'),
          h.p.children(`repos/effect/${libraryFolder}`),
          h.ul.children(
            Arr.map(
              Arr.groupWith(excerpts, (a, b) => a.caption === b.caption),
              (cited) => Card(h, cited),
            ),
          ),
        )
      : null,
  )
}
