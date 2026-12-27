import { assert, describe, it } from '@effect/vitest'
import { Option } from 'effect'

import { CodeText } from '#ui-learning/site/code-text'

describe('CodeText.buildCitations', () => {
  it.each([
    {
      caption: 'It runs once: `ui/View.ts:9`.',
      name: 'a sentence that a comment carries over its lines',
      text: '  /*\n   * Before. It runs\n   * once: `ui/View.ts:9`.\n   */\n  init()',
    },
    {
      caption: '🔬 It stops: `ui/View.ts:9`.',
      name: 'a sentence from the marker that opens it',
      text: '// ⚛️ As in JSX\n// 🔬 It stops: `ui/View.ts:9`.\nconst a = 1',
    },
    {
      caption: 'A save reloads, `ui/View.ts:9`.',
      name: 'a sentence after an empty line of the comment',
      text: '/*\n * The title\n *\n * A save reloads, `ui/View.ts:9`.\n */',
    },
    {
      caption: 'It runs once: `ui/View.ts:9`.',
      name: 'a sentence that goes on over two one-line comments',
      text: '// Before. It runs\n// once: `ui/View.ts:9`.\ninit()',
    },
    {
      caption: 'Rows are paired by place. `ui/View.ts:9`.',
      name: 'the sentence before a citation that stands alone',
      text: '/*\n * Before. Rows are paired by place.\n * `ui/View.ts:9`.\n */',
    },
    {
      caption: '🔬 `ui/View.ts:9`. `Rule` there has the ready ones.',
      name: 'the sentence after a citation that opens its mark',
      text: '/*\n * ⚛️ As in JSX.\n * 🔬 `ui/View.ts:9`. `Rule` there has the ready ones. After.\n */',
    },
    {
      caption: 'a mount: `ui/View.ts:9`',
      name: "a table's cell",
      text: '/*\n *   on the screen      a mount: `ui/View.ts:9`\n */',
    },
  ])('captions a line with $name', ({ caption, text }) => {
    assert.deepStrictEqual(CodeText.buildCitations(text), [
      { caption, line: Option.some(9), name: Option.none(), path: 'ui/View.ts' },
    ])
  })

  it.each([
    { expected: 'make', name: 'after its file', text: '`ui/View.ts › make`' },
    {
      expected: 'make',
      name: "on the comment's next line",
      text: '/*\n * `ui/View.ts ›\n *   make`\n */',
    },
    { expected: 'Outlet.key', name: 'with its member', text: '`ui/View.ts › Outlet.key`' },
  ])('finds the name that stands $name', ({ expected, text }) => {
    const [citation] = CodeText.buildCitations(text)

    assert.deepStrictEqual(citation?.name, Option.some(expected))
  })

  it('takes a name that stands without its file for one of the file before', () => {
    const text = '`ui/Mount.ts › makeStream` reports many times. And `› make` once.'

    assert.deepStrictEqual(
      CodeText.buildCitations(text).map(({ name, path }) => ({ name, path })),
      [
        { name: Option.some('makeStream'), path: 'ui/Mount.ts' },
        { name: Option.some('make'), path: 'ui/Mount.ts' },
      ],
    )
  })

  it.each([
    '`ui/../../../secret.ts:1`',
    '`ui/..%2F..%2Fsecret.ts:1`',
    '`/tmp/ui/secret.ts:1`',
    '`repos/alchemy/ui/secret.ts:1`',
    '`repos/effect/ai-docs/src/90_ui/01_basics/20_naming.ts`',
    '`ask-box.ts`',
  ])('finds none in %s, which is no file of the library', (text) => {
    assert.deepStrictEqual(CodeText.buildCitations(text), [])
  })
})

describe('CodeText.buildSources', () => {
  it('lists each file of the library once, with every name cited in it', () => {
    const text = [
      '`ui/Component.ts › Headless`, `ui/kit/Menu.ts`, `ui/Component.ts › provide`,',
      '`ui/Component.ts › Headless`, `ui/internal/kernel.ts:912`,',
      '`repos/effect/packages/effect/src/http/HttpClient.ts › HttpClient`',
    ].join('\n')

    assert.deepStrictEqual(CodeText.buildSources(CodeText.buildCitations(text)), [
      { names: ['Headless', 'provide'], path: 'ui/Component.ts' },
      { names: [], path: 'ui/kit/Menu.ts' },
      { names: [], path: 'ui/internal/kernel.ts' },
      { names: ['HttpClient'], path: 'http/HttpClient.ts' },
    ])
  })
})

describe('CodeText.buildSteps', () => {
  it.each([
    { line: ' * STEP 1. The Model: everything.', title: '1. The Model' },
    { line: '  // STEP 4. `update`, and more', title: '4. update' },
    { line: ' * STEP 5. Who runs again?', title: '5. Who runs again' },
    { line: ' * STEP 6. The code outside it stands', title: '6. The code outside it stands' },
  ])('titles "$line" by its first words', ({ line, title }) => {
    const lines = [[], [{ color: '', text: line }]]

    assert.deepStrictEqual(CodeText.buildSteps(lines), [{ line: 2, title }])
  })

  it.each([
    ' *    STEP 1.',
    ' * STEP 2.',
    ' * the `id` in `onEmit`, STEP 8.',
    ' * holds "fail". STEP 8 shows it.',
  ])('skips "%s", which only speaks of a step', (line) => {
    assert.deepStrictEqual(CodeText.buildSteps([[{ color: '', text: line }]]), [])
  })
})

describe('CodeText.buildCases', () => {
  it.each([
    {
      expected: ['AskPanel/empty', 'AskPanel/failed'],
      name: 'over its lines',
      text: 'export const A = Case.make(AskPanelNoDeps, {\n  empty: {},\n  failed: {\n    layer: a,\n  },\n})\n',
    },
    {
      expected: ['ChatList/loaded'],
      name: 'on one line',
      text: 'export const A = Case.make(ChatList, { loaded: {} })\n',
    },
  ])('names the cases of a fixture written $name', ({ expected, text }) => {
    assert.deepStrictEqual(CodeText.buildCases(text), expected)
  })
})

describe('CodeText.buildApiFiles', () => {
  it('finds each file of the api that the text imports, and none of a lesson', () => {
    const text = [
      "import { ApiClient } from '#ui-learning/api/api.client'",
      "import type { ChatId } from '#ui-learning/api/chat.model'",
      "import { ChatRow } from '#ui-learning/l03-children/chat-row'",
    ].join('\n')

    assert.deepStrictEqual(CodeText.buildApiFiles(text), ['api/api.client.ts', 'api/chat.model.ts'])
  })
})
