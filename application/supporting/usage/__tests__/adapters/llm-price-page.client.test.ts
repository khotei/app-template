import { assert, describe, it } from '@effect/vitest'
import { Effect, Exit, Result, String as Str } from 'effect'

import { LlmPricePage } from '#usage/adapters/llm-price-page.client'

/** The opening of Anthropic's pricing page as Markdown, its tables as the page lays them out. */
const page = [
  '# Pricing',
  '',
  "Learn about Anthropic's pricing structure for models and features.",
  '',
  '## Model pricing',
  '',
  'The following table shows pricing for all Claude models across different usage tiers:',
  '',
  '| Model | Base Input Tokens | 5m Cache Writes | 1h Cache Writes | Cache Hits & Refreshes | Output Tokens |',
  '|---|---|---|---|---|---|',
  '| Claude Opus 4.1 | $15 / MTok | $18.75 / MTok | $30 / MTok | $1.50 / MTok | $75 / MTok |',
  '| Claude Sonnet 5.5 | $2 / MTok | $2.50 / MTok | $4 / MTok | $0.10 / MTok<sup>2</sup> | $10 / MTok |',
  '| Claude Haiku 5.5 (for prompts up to 100,000 tokens) | $0.10 / MTok | $0.125 / MTok | $0.20 / MTok | $0.01 / MTok | $0.50 / MTok |',
  '| Claude Haiku 5.5 (for prompts over 100,000 tokens) | $0.50 / MTok | $0.625 / MTok | $1 / MTok | $0.05 / MTok | $2.50 / MTok |',
  '',
  '<sup>2</sup> A cache hit costs 5% of the base input price.',
  '',
  '## Batch processing',
  '',
  '| Model | Batch input | Batch output |',
  '|---|---|---|',
  '| Claude Sonnet 5.5 | $1 / MTok | $5 / MTok |',
  '| Claude Haiku 5.5 | $0.05 / MTok | $0.25 / MTok |',
  '',
].join('\n')

const sonnetRow = '| Claude Sonnet 5.5 | $2 / MTok |'

describe('LlmPricePage.decode', () => {
  it.effect(
    "reads the app's models' prices a token from the first table, Haiku's up to 100 000 tokens",
    () =>
      Effect.gen(function* () {
        const prices = yield* LlmPricePage.decode(page)

        assert.deepStrictEqual(prices, [
          {
            model: 'claude-sonnet-5-5',
            inputNanousd: 2_000,
            cacheWriteNanousd: 2_500,
            cacheReadNanousd: 100,
            outputNanousd: 10_000,
          },
          {
            model: 'claude-haiku-5-5',
            inputNanousd: 100,
            cacheWriteNanousd: 125,
            cacheReadNanousd: 10,
            outputNanousd: 500,
          },
        ])
      }),
  )

  it.effect('reads a price of cents exactly', () =>
    Effect.gen(function* () {
      const cents = Str.replace(page, sonnetRow, '| Claude Sonnet 5.5 | $2.01 / MTok |')

      const prices = yield* LlmPricePage.decode(cents)

      assert.strictEqual(prices[0]?.inputNanousd, 2_010)
    }),
  )

  it.effect.each([
    {
      name: 'a price per token',
      markdown: Str.replace(page, sonnetRow, '| Claude Sonnet 5.5 | $2 / token |'),
      defect:
        'no price per million tokens in whole nanousd a token in claude-sonnet-5-5\'s cell "$2 / token" of the pricing page',
    },
    {
      name: 'a blank price',
      markdown: Str.replace(page, sonnetRow, '| Claude Sonnet 5.5 | $ / MTok |'),
      defect:
        'no price per million tokens in whole nanousd a token in claude-sonnet-5-5\'s cell "$ / MTok" of the pricing page',
    },
    {
      name: 'a price finer than a nanousd a token',
      markdown: Str.replace(page, sonnetRow, '| Claude Sonnet 5.5 | $0.0001 / MTok |'),
      defect:
        'no price per million tokens in whole nanousd a token in claude-sonnet-5-5\'s cell "$0.0001 / MTok" of the pricing page',
    },
    {
      name: 'a model the first table lacks, though the batch table lists it',
      markdown: Str.replace(page, /\| Claude Haiku 5\.5 \(for prompts [^\n]*\n/g, ''),
      defect:
        'no row of claude-haiku-5-5 in the first table under "## Model pricing" of the pricing page',
    },
    {
      name: 'a pricing section of prose alone, though a later section holds a model table',
      markdown: Str.replace(
        page,
        /(\| Model \| Base Input.*?\n)\n/s,
        '\n## Long context pricing\n\n$1\n',
      ),
      defect:
        'no row of claude-sonnet-5-5 in the first table under "## Model pricing" of the pricing page',
    },
  ])('dies naming what it cannot read: $name', ({ markdown, defect }) =>
    Effect.gen(function* () {
      const exit = yield* LlmPricePage.decode(markdown).pipe(Effect.exit)

      assert.deepStrictEqual(Exit.findDefect(exit), Result.succeed(defect))
    }),
  )
})
