import { assert, describe, it } from '@effect/vitest'

import { CodeText } from '#ui-learning/site/code-text'

describe('CodeText.split', () => {
  it.each([
    {
      expected: [
        { kind: 'code', text: 'a(' },
        { kind: 'string', text: "'b'" },
        { kind: 'code', text: ') ' },
        { kind: 'comment', text: '// c' },
        { kind: 'code', text: '\nd' },
      ],
      name: 'a string and a comment from the code',
      text: "a('b') // c\nd",
    },
    {
      expected: [
        { kind: 'code', text: '' },
        { kind: 'comment', text: "/* it's\n one */" },
        { kind: 'code', text: ' a' },
      ],
      name: 'no string out of an apostrophe in a comment',
      text: "/* it's\n one */ a",
    },
    {
      expected: [
        { kind: 'code', text: '' },
        { kind: 'string', text: "'http://a'" },
        { kind: 'code', text: '' },
      ],
      name: 'no comment out of a URL in a string',
      text: "'http://a'",
    },
    {
      expected: [
        { kind: 'code', text: '' },
        { kind: 'string', text: String.raw`'it\'s'` },
        { kind: 'code', text: ' a' },
      ],
      name: 'a string at its own end, past an escaped quote',
      text: String.raw`'it\'s' a`,
    },
    {
      expected: [
        { kind: 'code', text: '' },
        { kind: 'string', text: '"the chat\'s"' },
        { kind: 'code', text: ', ' },
        { kind: 'string', text: "'a'" },
        { kind: 'code', text: '' },
      ],
      name: 'no string out of an apostrophe in double quotes',
      text: `"the chat's", 'a'`,
    },
  ])('cuts $name', ({ expected, text }) => {
    assert.deepStrictEqual(CodeText.split(text), expected)
  })
})

describe('CodeText.buildSources', () => {
  it('lists each file of the library once, with every name cited in it', () => {
    const text = [
      '`ui/Component.ts › Headless`, `ui/kit/Menu.ts`, `ui/Component.ts › provide`,',
      '`ui/Component.ts › Headless`, `ui/internal/kernel.ts:912`,',
      '`repos/effect/packages/effect/src/http/HttpClient.ts › HttpClient`,',
      '`repos/effect/ai-docs/src/90_ui/01_basics/20_naming.ts`, `ask-box.ts`',
    ].join('\n')

    assert.deepStrictEqual(CodeText.buildSources(text), [
      { names: ['Headless', 'provide'], path: 'ui/Component.ts' },
      { names: [], path: 'ui/kit/Menu.ts' },
      { names: [], path: 'ui/internal/kernel.ts' },
      { names: ['HttpClient'], path: 'http/HttpClient.ts' },
    ])
  })

  it('takes a name that stands without its file for one of the file before', () => {
    const text = '`ui/Mount.ts › makeStream` reports many times, and `› make` once. `ui/View.ts`'

    assert.deepStrictEqual(CodeText.buildSources(text), [
      { names: ['makeStream', 'make'], path: 'ui/Mount.ts' },
      { names: [], path: 'ui/View.ts' },
    ])
  })

  it('finds the name on the next line of a comment', () => {
    const text = '/*\n * a mount: `ui/html/HtmlMount.ts ›\n *   OnScreen`\n */'

    assert.deepStrictEqual(CodeText.buildSources(text), [
      { names: ['OnScreen'], path: 'ui/html/HtmlMount.ts' },
    ])
  })
})
