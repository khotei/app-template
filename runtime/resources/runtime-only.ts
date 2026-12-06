import { Effect } from 'effect'

/**
 * Runs `effect` only where the bundle runs, a deployed Lambda, its value `Option.none()` at the
 * deploy's plan.
 *
 * Alchemy runs a Lambda's init at the plan too, on the source, and its config hook records every
 * `Config` read there, from the deployer's shell, as the Lambda's environment
 * (`repos/alchemy/packages/alchemy/src/Platform.ts:612-633`); the stack binds the app's
 * environment itself, so the app is built only where the Lambda runs, which the bundler marks
 * (`repos/alchemy/packages/alchemy/src/Phase.ts:6-19`).
 */
export const runtimeOnly = <A, E, R>(effect: Effect.Effect<A, E, R>) =>
  Effect.when(
    effect,
    Effect.sync(() => globalThis.__ALCHEMY_RUNTIME__ === true),
  )
