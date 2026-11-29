import type * as AWS from '@alchemy.run/aws'
import { Platform } from 'alchemy'
import type { Main, Platform as PlatformOf, PlatformProps } from 'alchemy/Platform'
import * as Provider from 'alchemy/Provider'
import type { Resource } from 'alchemy/Resource'
import {
  createHostRuntimeContext,
  type HostRuntimeContext,
  ServerHost,
} from 'alchemy/Runtime/Process'
import { Stack } from 'alchemy/Stack'
import { Effect, Layer } from 'effect'

/**
 * A process on this machine that runs an init the way an ECS task runs it, with the same
 * bindings: the deploy records what the init binds as `processEnv`, which a `Command.Dev` hands
 * the process it starts.
 */
export interface HostProcess
  extends Resource<
    'AppTemplate.HostProcess',
    PlatformProps & { readonly env?: Record<string, unknown> },
    { readonly processEnv: Record<string, string> },
    never,
    Provider.Provider<HostProcess>
  > {}

/** What an init gets beside the platform's own services: an ECS task's, as the entry is its bootstrap. */
type HostProcessServices = AWS.ECS.TaskServices

type HostProcessShape = Main<HostProcessServices>

interface HostProcessRuntimeContext extends HostRuntimeContext {
  readonly Type: 'AppTemplate.HostProcess'
}

export const HostProcess: PlatformOf<
  HostProcess,
  HostProcessServices,
  HostProcessShape,
  HostProcessRuntimeContext
> = Platform('AppTemplate.HostProcess', {
  createRuntimeContext: createHostRuntimeContext('AppTemplate.HostProcess') as (
    id: string,
  ) => HostProcessRuntimeContext,
})

/**
 * The env an ECS task gets (`aws/src/ECS/Task.ts`): the stack, the runtime phase and what the
 * init bound, whose values are strings or the marker-packed `Redacted` ones.
 */
export const HostProcessProvider = () =>
  Provider.effect(
    HostProcess,
    Effect.gen(function* () {
      const stack = yield* Stack
      return {
        reconcile: ({ news }) =>
          Effect.succeed({
            processEnv: {
              ALCHEMY_STACK_NAME: stack.name,
              ALCHEMY_STAGE: stack.stage,
              ALCHEMY_PHASE: 'runtime',
              ...(news.env as Record<string, string>),
            },
          }),
        delete: () => Effect.void,
      }
    }),
  )

/**
 * Provides `layer` to an init for its process's life. It is built in the init's own scope, which
 * the platform keeps open while the process runs; `Effect.provide` would close it, and a pool in
 * it, as the init returns.
 */
export const provideForProcess =
  <ROut, E2, RIn>(layer: Layer.Layer<ROut, E2, RIn>) =>
  <A, E, R>(init: Effect.Effect<A, E, R>) =>
    Layer.build(layer).pipe(Effect.flatMap((context) => Effect.provideContext(init, context)))

/**
 * Logs `<name> started` once the process runs, never at the deploy, which runs the init too, and
 * `<name> stopped` when another runner of the process fails and ends the rest. Ctrl-C kills the
 * process with no finalizer, as Alchemy's bootstrap handles no signal.
 */
export const logLifecycle = Effect.fnUntraced(function* (name: string) {
  const host = yield* ServerHost
  yield* host.run(
    Effect.logInfo(`${name} started`).pipe(
      Effect.andThen(Effect.never),
      Effect.ensuring(Effect.logInfo(`${name} stopped`)),
    ),
  )
})
