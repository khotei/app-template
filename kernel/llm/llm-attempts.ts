import type { Generated } from '@effect/ai-anthropic'
import { Array as Arr, Context, type Data, Effect, Layer, Ref } from 'effect'

/**
 * One request sent to the language model, which the provider may bill: answered with its usage, or
 * cut or interrupted with no answer, known only by what it sent.
 */
export type LlmAttempt = Data.TaggedEnum<{
  Answered: {
    readonly model: string
    readonly usage: {
      readonly inputTokens: number
      readonly outputTokens: number
      readonly cacheReadTokens: number
      readonly cacheWriteTokens: number
    }
    readonly stopReason: Generated.BetaStopReason | null
  }
  Unanswered: { readonly model: string; readonly bytes: number; readonly maxTokens: number }
}>

/**
 * Where each attempt of the language model's client is reported, in the fiber that made it, so an
 * implementation reads what its caller provided there.
 */
export class LlmAttempts extends Context.Service<
  LlmAttempts,
  { readonly report: (attempt: LlmAttempt) => Effect.Effect<void> }
>()('@app-template/kernel/llm/LlmAttempts') {
  /** A Fake that appends each attempt to `reported`, with the context it was reported in. */
  static readonly layerTest = (
    reported: Ref.Ref<
      ReadonlyArray<{ readonly attempt: LlmAttempt; readonly context: Context.Context<never> }>
    >,
  ) =>
    Layer.succeed(
      this,
      this.of({
        report: (attempt) =>
          Effect.context<never>().pipe(
            Effect.flatMap((context) =>
              Ref.update(reported, (all) => Arr.append(all, { attempt, context })),
            ),
          ),
      }),
    )
}
