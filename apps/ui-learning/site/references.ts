import { Array as Arr, Result, String as Str } from 'effect'
import type { Html } from 'effect/ui/html'

import { CodeText } from '#ui-learning/site/code-text'
import type { Lesson } from '#ui-learning/site/course'

/** The release `repos/effect` holds, by its tag. */
export const effectTag = 'effect@4.2.1'

interface Source {
  /** What the lesson cites in the file. */
  readonly names: ReadonlyArray<string>
  readonly path: string
}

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
              h.a
                .attr(
                  'href',
                  `https://github.com/Effect-TS/effect/blob/${effectTag}/${folder}${path}`,
                )
                .children(path),
              Arr.map(names, (name) => h.code.children(name)),
            ),
          ),
        ),
      )
    : null

// The website has a page for each module, and none for an internal one.
const buildApiPages = (sources: ReadonlyArray<Source>) =>
  Arr.filterMap(sources, ({ path }) =>
    Str.includes('/internal/')(path) ? Result.failVoid : Result.succeed(path.replace(/\.ts$/, '')),
  )

/** Where to read on. A path is the file under `repos/effect`, its link the same file on the web. */
export const References = <M>(h: Html.H<M>, { examples, guide }: Lesson, code: string) => {
  const sources = CodeText.buildSources(code)
  const apiPages = buildApiPages(sources)
  return h.section.class('references').children(
    h.h2.children('Read on'),
    h.div.children(
      Group(h, { folder: 'ai-docs/src/90_ui/', sources: toSources(guide), title: 'The guide' }),
      Group(h, { folder: 'examples/ui/', sources: toSources(examples), title: 'Example apps' }),
      Group(h, {
        folder: 'packages/effect/src/',
        sources,
        title: 'The library, where the lesson cites it',
      }),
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
  )
}
