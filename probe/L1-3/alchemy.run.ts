import * as AWS from "@alchemy.run/aws";
import * as Alchemy from "alchemy";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import ApiLive, { Api } from "./src/Api.ts";
import { Drained, Jobs } from "./src/infra.ts";
import WorkerLive, { Worker } from "./src/Worker.ts";

export default Alchemy.Stack(
  "ProbeL13",
  { providers: AWS.providers(), state: Alchemy.localState() },
  Effect.gen(function* () {
    const api = yield* Api;
    const worker = yield* Worker;
    const queue = yield* Jobs;
    const bucket = yield* Drained;
    return {
      url: api.url,
      apiServiceName: api.serviceName,
      workerServiceName: worker.serviceName,
      queueUrl: queue.queueUrl,
      bucketName: bucket.bucketName,
    };
  }).pipe(Effect.provide(Layer.mergeAll(ApiLive, WorkerLive))),
);
