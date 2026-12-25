import {
  Array as Arr,
  BigDecimal,
  Context,
  Effect,
  Layer,
  Option,
  pipe,
  Record,
  Result,
  String as Str,
} from 'effect'
import { HttpClient } from 'effect/http'

import type { LlmModelPrice, LlmTokenPrices } from '#usage/domain/llm-price/llm-price.model'
import { type LlmModel, llmModels } from '#usage/domain/llm-usage/llm-usage.util'

/** The column of each token price in the page's model table, its first column the model's name. */
const priceColumns = {
  cacheReadNanousd: 4,
  cacheWriteNanousd: 2,
  inputNanousd: 1,
  outputNanousd: 5,
} as const satisfies Record<keyof LlmTokenPrices, number>

const dollarsPerMTok = /^\$(\d+(?:\.\d+)?) \/ MTok$/

/** A dollar per million tokens is a thousand nanousd a token. */
const nanousdPerDollarPerMTok = BigDecimal.fromBigInt(1_000n)

const pricingSection = '## Model pricing'

/**
 * The cells of each row of the first table under `## Model pricing`, before the next heading, its
 * header and rule dropped.
 */
const readModelRows = (markdown: string) =>
  pipe(
    markdown,
    Str.split('\n'),
    Arr.dropWhile((line) => line !== pricingSection),
    Arr.drop(1),
    Arr.takeWhile((line) => !Str.startsWith('#')(line)),
    Arr.dropWhile((line) => !Str.startsWith('|')(line)),
    Arr.takeWhile((line) => Str.startsWith('|')(line)),
    Arr.drop(2),
    Arr.map((line) =>
      pipe(
        line,
        Str.split('|'),
        Arr.map((cell) => Str.trim(cell)),
        Arr.drop(1),
        Arr.dropRight(1),
      ),
    ),
  )

/** The model a row's name cell names: `Claude Haiku 5.5 (for prompts …)` is `claude-haiku-5-5`. */
const readModelId = (name: string) =>
  pipe(name, Str.replace(/\s*\(.*\)$/, ''), Str.toLowerCase, Str.replace(/[ .]/g, '-'))

/**
 * A cell's dollars per million tokens, a footnote's `<sup>` cut, as whole nanousd a token, exactly;
 * none for a finer price, which `llm_prices`' integer columns cannot hold.
 */
const readNanousd = (cell: string) =>
  pipe(
    cell,
    Str.replace(/<sup>.*?<\/sup>/g, ''),
    Str.match(dollarsPerMTok),
    Option.flatMapNullishOr((match) => match[1]),
    Option.flatMap((dollars) => BigDecimal.fromString(dollars)),
    Option.map((dollars) => BigDecimal.multiply(dollars, nanousdPerDollarPerMTok)),
    Option.filter((nanousd) => BigDecimal.isInteger(nanousd)),
    Option.map((nanousd) => BigDecimal.toNumberUnsafe(nanousd)),
  )

const readPrice = (model: LlmModel, cells: ReadonlyArray<string>) =>
  Result.all(
    Record.map(priceColumns, (column) => {
      const cell = Arr.get(cells, column).pipe(Option.getOrElse(() => ''))
      const nanousd = readNanousd(cell)
      return Result.fromOption(
        nanousd,
        () =>
          `no price per million tokens in whole nanousd a token in ${model}'s cell "${cell}" of the pricing page`,
      )
    }),
  ).pipe(Result.map((prices) => ({ model, ...prices })))

const pricingPageUrl = 'https://platform.claude.com/docs/en/about-claude/pricing.md'

/** Anthropic's pricing page, as Markdown, where the prices of `llm_prices` come from. */
export class LlmPricePage {
  /**
   * The price of each of the app's models in the first table under `## Model pricing`, before the
   * next heading, its first row of the model, which for Haiku is its price up to 100 000 tokens;
   * fails naming the first model the table lacks or cell that holds no `$<dollars> / MTok` of
   * whole nanousd a token.
   */
  static readonly decode = (
    markdown: string,
  ): Result.Result<ReadonlyArray<LlmModelPrice>, string> => {
    const rows = readModelRows(markdown)

    return Result.all(
      Arr.map(llmModels, (model) =>
        pipe(
          Arr.findFirst(rows, (cells) =>
            Arr.head(cells).pipe(Option.exists((name) => readModelId(name) === model)),
          ),
          Result.fromOption(
            () =>
              `no row of ${model} in the first table under "${pricingSection}" of the pricing page`,
          ),
          Result.flatMap((cells) => readPrice(model, cells)),
        ),
      ),
    )
  }
}

export class LlmPricePageClient extends Context.Service<
  LlmPricePageClient,
  {
    /**
     * The prices Anthropic's pricing page lists today for the app's models; dies when the page
     * cannot be fetched or `LlmPricePage.decode` refuses it, so no price is stored from a page it
     * misreads.
     */
    readonly read: () => Effect.Effect<ReadonlyArray<LlmModelPrice>>
  }
>()('@app-template/application/supporting/usage/infra/adapters/LlmPricePageClient', {
  make: Effect.gen(function* () {
    const client = (yield* HttpClient.HttpClient).pipe(HttpClient.filterStatusOk)

    const read = Effect.fn('LlmPricePageClient.read')(
      () => client.get(pricingPageUrl),
      Effect.flatMap((response) => response.text),
      Effect.flatMap((markdown) => Effect.fromResult(LlmPricePage.decode(markdown))),
      Effect.orDie,
    )

    return { read }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
