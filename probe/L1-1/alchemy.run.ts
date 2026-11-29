import * as AWS from "@alchemy.run/aws";
import * as Alchemy from "alchemy";
import * as Command from "alchemy/Command";
import * as Output from "alchemy/Output";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import ApiLive, { Api } from "./src/api.ts";
import { HostProcessProvider } from "./src/host.ts";
import { Files, Jobs } from "./src/infra.ts";
import WorkerLive, { Worker } from "./src/worker.ts";

const API_PORT = Number(process.env.API_PORT ?? 3020);

export default Alchemy.Stack(
  "ProbeL11",
  { providers: Layer.mergeAll(AWS.providers(), HostProcessProvider()), state: Alchemy.localState() },
  Effect.gen(function* () {
    const api = yield* Api;
    const worker = yield* Worker;
    const apiDev = yield* Command.Dev("ApiDev", { command: "bun --watch dev.ts api", env: api.processEnv, port: API_PORT });
    yield* Command.Dev("WorkerDev", { command: "bun --watch dev.ts worker", env: worker.processEnv });
    return {
      url: apiDev.url,
      apiEnvKeys: Output.map((env: Record<string, string>) => Object.keys(env).sort().join(","))(api.processEnv),
      queueUrl: (yield* Jobs).queueUrl,
      bucketName: (yield* Files).bucketName,
    };
  }).pipe(Effect.provide(Layer.mergeAll(ApiLive, WorkerLive))),
);
