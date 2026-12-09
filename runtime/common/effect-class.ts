import { type Effect, Effectable } from 'effect'

/**
 * The base class a template returns, an instance declared as
 * `class <Name> extends <Template>(…) {}`: the class is itself `effect`, as Alchemy's
 * `Lambda.Function` class is, so `yield* <Name>` runs it, and it holds `statics`, what its callers
 * read of the resource beside its attributes.
 */
export const EffectClass = <A, E, R, const Statics extends object>(
  label: string,
  effect: Effect.Effect<A, E, R>,
  statics: Statics,
) =>
  Object.assign(
    class {},
    Effectable.Prototype<Effect.Effect<A, E, R>>({ label, evaluate: () => effect }),
    statics,
  )
