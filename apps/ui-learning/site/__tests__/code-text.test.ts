import { assert, describe, it } from '@effect/vitest'

import { CodeText } from '#ui-learning/site/code-text'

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
