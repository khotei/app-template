import { Platform } from "alchemy";
import * as Provider from "alchemy/Provider";
import type { Resource } from "alchemy/Resource";
import { createHostRuntimeContext } from "alchemy/Runtime/Process";
import { Stack } from "alchemy/Stack";
import * as Effect from "effect/Effect";

/**
 * A process on this machine that runs a platform init (bindings, `fetch`, `host.run`) the way an
 * ECS task does. Deploy captures the bindings' env; `Command.Dev` starts the process with it.
 */
export interface HostProcess
  extends Resource<
    "Probe.HostProcess",
    { env?: Record<string, unknown> },
    { processEnv: Record<string, string> }
  > {}

export const HostProcess: any = Platform("Probe.HostProcess", {
  createRuntimeContext: createHostRuntimeContext("Probe.HostProcess"),
});

// The env an ECS task gets (aws/src/ECS/Task.ts:1302-1306, 1551-1556): the stack, the phase, and
// what init's bindings and Config reads set on the runtime context (folded into `news.env`).
export const HostProcessProvider = () =>
  Provider.effect(
    HostProcess,
    Effect.gen(function* () {
      const stack = yield* Stack;
      return {
        reconcile: ({ news }: { news: HostProcess["Props"] }) =>
          Effect.succeed({
            processEnv: {
              ALCHEMY_STACK_NAME: stack.name,
              ALCHEMY_STAGE: stack.stage,
              ALCHEMY_PHASE: "runtime",
              ...(news.env as Record<string, string>),
            },
          }),
        delete: () => Effect.void,
      };
    }),
  );
