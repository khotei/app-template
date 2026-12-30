import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Exit, Layer, Result, String as Str } from 'effect'
import { HttpClient, HttpClientResponse } from 'effect/http'

import { LlmPricePage, LlmPricePageClient } from '#usage/infra/adapters/llm-price-page.client'

/** The opening of Anthropic's pricing page as Markdown, its tables as the page lays them out. */
const page = Arr.join(
  [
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
  ],
  '\n',
)

const sonnetRow = '| Claude Sonnet 5.5 | $2 / MTok |'

/** The client whose every request is answered by a page of `markdown`. */
const layerLlmPricePageClientTest = (markdown: string) =>
  LlmPricePageClient.layer.pipe(
    Layer.provide(
      Layer.succeed(
        HttpClient.HttpClient,
        HttpClient.make((request) =>
          Effect.succeed(HttpClientResponse.fromWeb(request, new Response(markdown))),
        ),
      ),
    ),
  )

describe('LlmPricePage.decode', () => {
  it.effect(
    "reads the app's models' prices a token from the first table, Haiku's up to 100 000 tokens",
    () =>
      Effect.gen(function* () {
        const prices = yield* LlmPricePage.decode(page)

        assert.deepStrictEqual(prices, [
          {
            cacheReadNanousd: 100,
            cacheWriteNanousd: 2_500,
            inputNanousd: 2_000,
            model: 'claude-sonnet-5-5',
            outputNanousd: 10_000,
          },
          {
            cacheReadNanousd: 10,
            cacheWriteNanousd: 125,
            inputNanousd: 100,
            model: 'claude-haiku-5-5',
            outputNanousd: 500,
          },
        ])
      }),
  )

  it.effect('reads a price of cents exactly', () =>
    Effect.gen(function* () {
      const cents = Str.replace(page, sonnetRow, '| Claude Sonnet 5.5 | $2.01 / MTok |')

      const [first] = yield* LlmPricePage.decode(cents)

      assert.strictEqual(first?.inputNanousd, 2_010)
    }),
  )

  it.effect.each([
    {
      markdown: Str.replace(page, sonnetRow, '| Claude Sonnet 5.5 | $2 / token |'),
      name: 'a price per token',
      refusal:
        'no price per million tokens in whole nanousd a token in claude-sonnet-5-5\'s cell "$2 / token" of the pricing page',
    },
    {
      markdown: Str.replace(page, sonnetRow, '| Claude Sonnet 5.5 | $ / MTok |'),
      name: 'a blank price',
      refusal:
        'no price per million tokens in whole nanousd a token in claude-sonnet-5-5\'s cell "$ / MTok" of the pricing page',
    },
    {
      markdown: Str.replace(page, sonnetRow, '| Claude Sonnet 5.5 | $0.0001 / MTok |'),
      name: 'a price finer than a nanousd a token',
      refusal:
        'no price per million tokens in whole nanousd a token in claude-sonnet-5-5\'s cell "$0.0001 / MTok" of the pricing page',
    },
    {
      markdown: Str.replace(page, /\| Claude Haiku 5\.5 \(for prompts [^\n]*\n/g, ''),
      name: 'a model the first table lacks, though the batch table lists it',
      refusal:
        'no row of claude-haiku-5-5 in the first table under "## Model pricing" of the pricing page',
    },
    {
      markdown: Str.replace(
        page,
        /(\| Model \| Base Input.*?\n)\n/s,
        '\n## Long context pricing\n\n$1\n',
      ),
      name: 'a pricing section of prose alone, though a later section holds a model table',
      refusal:
        'no row of claude-sonnet-5-5 in the first table under "## Model pricing" of the pricing page',
    },
  ])('dies on the page naming what it cannot read: $name', ({ markdown, refusal }) =>
    Effect.gen(function* () {
      const exit = yield* LlmPricePage.decode(markdown).pipe(Effect.exit)

      assert.deepStrictEqual(Exit.findDefect(exit), Result.succeed(refusal))
    }),
  )
})

describe('LlmPricePageClient', () => {
  describe('read', () => {
    it.effect('answers the prices of the page it is answered', () =>
      Effect.gen(function* () {
        const client = yield* LlmPricePageClient

        const prices = yield* client.read

        assert.deepStrictEqual(prices, yield* LlmPricePage.decode(page))
      }).pipe(Effect.provide(layerLlmPricePageClientTest(page))),
    )

    it.effect('dies naming what the page it is answered lacks', () =>
      Effect.gen(function* () {
        const client = yield* LlmPricePageClient

        const exit = yield* client.read.pipe(Effect.exit)

        assert.deepStrictEqual(
          Exit.findDefect(exit),
          Result.succeed(
            'no row of claude-sonnet-5-5 in the first table under "## Model pricing" of the pricing page',
          ),
        )
      }).pipe(Effect.provide(layerLlmPricePageClientTest('# Pricing'))),
    )
  })
})
