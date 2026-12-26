// The doc lint (`make docs`): the Markdown outside docs/tickets/ and repos/, held to the width
// and to the four rules below; every other markdownlint rule is off.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { relative, resolve } from 'node:path'

import { filtersOf } from '#lint/rule-filters'

const root = resolve(import.meta.dirname, '../..')

// The vendored repositories under repos/ put `git ls-files` past Node's default buffer of 1 MiB.
const GIT_OUTPUT_LIMIT = 64 * 1024 * 1024

function git(...args) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: GIT_OUTPUT_LIMIT })
    .split('\n')
    .filter(Boolean)
}

// The most lines a CLAUDE.md or a rule file holds, read from the root CLAUDE.md, which states it.
const claudeMd = readFileSync(resolve(root, '.claude/CLAUDE.md'), 'utf8')
const maxLines = Number(/holds at most (\d+) lines/.exec(claudeMd)[1])

const tops = [...new Set(git('ls-files').map((file) => file.split('/')[0]))]
// A path is a span that starts at a tracked top-level entry and holds no placeholder, glob or
// space.
const PATH = new RegExp(
  `^(${tops.map((top) => top.replace(/[.]/g, '[.]')).join('|')})(/[A-Za-z0-9._-]+)*/?$`,
)
// Named on purpose, absent on purpose: the folders the docs forbid.
const ABSENT = ['docs/adr/', 'docs/superpowers/', '.claude/commands/']
// The roadmap plans files not built yet.
const ROADMAP = 'docs/knowledge/roadmap.md'
// The instruction files Claude reads, and a source path in one: a span with a `/` that ends in
// .ts, .tsx or .json and holds no placeholder or glob; a package specifier (`@<scope>/…`) passes.
// It fails whether the file exists or not: a source path in an instruction is an instance a rename
// turns false, and the instruction loads in every session it matches.
const INSTRUCTION = /^((.*\/)?CLAUDE[.]md|[.]claude\/(rules|skills|agents)\/.*)$/
const SOURCE_PATH = /^[^`<*?[{]*\/[^`<*?[{]*[.](ts|tsx|json)$/
const RULE = /^[.]claude\/rules\/.*[.]md$/

function fileOf(params) {
  return relative(root, resolve(params.name))
}

// Each line with its number, the front matter's included: markdownlint parts them.
function* linesOf(params) {
  for (const [index, line] of params.frontMatterLines.entries())
    yield { frontMatter: true, line, lineNumber: index + 1 }
  for (const [index, line] of params.lines.entries()) yield { line, lineNumber: index + 1 }
}

function* spansOf(params) {
  for (const at of linesOf(params))
    for (const [span] of at.line.matchAll(/`[^`]+`/g)) yield { ...at, text: span.slice(1, -1) }
}

const missingPath = {
  description: 'A backticked path the repo lacks: fix the path, or cut it',
  function: (params, onError) => {
    if (fileOf(params) === ROADMAP) return
    for (const { text, lineNumber, frontMatter } of spansOf(params)) {
      const path = text.replace(/ › .*/, '')
      if (PATH.test(path) && !ABSENT.includes(path) && !existsSync(resolve(root, path)))
        onError({ detail: path, frontMatter, lineNumber })
    }
  },
  names: ['missing-path'],
  parser: 'none',
  tags: ['paths'],
}

const sourcePath = {
  description:
    'An instruction file names a source file: write a <placeholder> pattern or the package specifier',
  function: (params, onError) => {
    if (!INSTRUCTION.test(fileOf(params))) return
    for (const { text, lineNumber, frontMatter } of spansOf(params))
      if (SOURCE_PATH.test(text) && !/^@[a-z0-9-]+\//.test(text))
        onError({ detail: text, frontMatter, lineNumber })
  },
  names: ['source-path'],
  parser: 'none',
  tags: ['paths'],
}

// A rule loads only where its paths: filter matches a file, so a filter that matches none loads it
// nowhere. git's glob reads * and ** as the harness does and has no braces, so a brace fails too;
// a filter with no slash it matches at the root alone, where the harness matches it at any depth.
// Each glob is asked of git once: many rule files share one, and each git call reads the whole index.
const matchesByGlob = new Map()
function matchesNoFile(glob) {
  if (!matchesByGlob.has(glob)) {
    const files = git('ls-files', '--cached', '--others', '--exclude-standard', `:(glob)${glob}`)
    matchesByGlob.set(glob, files.length > 0)
  }
  return !matchesByGlob.get(glob)
}

const unmatchedFilter = {
  description:
    'A rule filter matches no file: point it at a folder that exists, with * and ** only',
  function: (params, onError) => {
    if (!RULE.test(fileOf(params))) return
    for (const { filter, glob, lineNumber } of filtersOf(params.frontMatterLines))
      if (matchesNoFile(glob)) onError({ detail: filter, frontMatter: true, lineNumber })
  },
  names: ['unmatched-filter'],
  parser: 'none',
  tags: ['rules'],
}

const overLimit = {
  description:
    'Over its limit: cut what line-earns-its-place refuses, else split as instruction-file-within-its-limit asks',
  function: (params, onError) => {
    const file = fileOf(params)
    if (!/(^|\/)CLAUDE[.]md$/.test(file) && !RULE.test(file)) return
    const lines = [...params.frontMatterLines, ...params.lines]
    const length = lines.at(-1) === '' ? lines.length - 1 : lines.length
    if (length > maxLines)
      onError({
        detail: `${length} lines, over ${maxLines}`,
        lineNumber: maxLines + 1 - params.frontMatterLines.length,
      })
  },
  names: ['over-limit'],
  parser: 'none',
  tags: ['rules'],
}

const customRules = [missingPath, sourcePath, unmatchedFilter, overLimit]

export default {
  config: {
    // A prose line wraps at 100, as bun fmt's printWidth does the code; a line with no space past
    // 100 (a lone link or code span) passes.
    MD013: { code_blocks: false, headings: false, line_length: 100, tables: false },
    default: false,
    // `default: false` turns a custom rule off too, unsaid, unless its name is a key here.
    ...Object.fromEntries(customRules.map(({ names: [name] }) => [name, true])),
  },
  customRules,
  // The root file only: `true` searches the whole tree for .gitignore files, half of a run, and
  // the repo's other ones are all in repos/.
  gitignore: '.gitignore',
  globs: ['**/*.md'],
  ignores: ['.git/**', 'docs/tickets/**', 'repos/**'],
  noBanner: true,
  noInlineConfig: true,
  noProgress: true,
}
