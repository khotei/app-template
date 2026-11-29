import * as AWS from "@alchemy.run/aws";
import { SQSQueueEventSource } from "@alchemy.run/aws/Server/SQSQueueEventSource";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import { BUN_IMAGE, bridge, Cluster, Drained, Jobs, runtimePlatform } from "./infra.ts";

export class Worker extends AWS.ECS.Service<Worker>()("Worker") {}

// No `port`, no `loadBalancer`, no `fetch`: only the queue loop that
// SQSQueueEventSource runs through ServerHost.run.
export default Worker.make(
  Effect.gen(function* () {
    const cluster = yield* Cluster;
    return {
      cluster,
      main: import.meta.url,
      image: BUN_IMAGE,
      cpu: 256,
      memory: 512,
      desiredCount: 1,
      runtimePlatform,
      ...bridge,
    };
  }),
  Effect.gen(function* () {
    const queue = yield* Jobs;
    const put = yield* AWS.S3.PutObject(yield* Drained);
    yield* AWS.SQS.consumeQueueMessages(
      queue,
      Effect.fn(function* (event) {
        for (const record of event.Records) {
          yield* Effect.logInfo(`drained ${record.messageId}: ${record.body}`);
          yield* put({ Key: record.messageId, Body: record.body }).pipe(Effect.orDie);
        }
      }),
    );
    return {};
  }).pipe(
    Effect.provide(
      Layer.provideMerge(
        SQSQueueEventSource,
        Layer.mergeAll(
          AWS.SQS.ReceiveMessageHttp,
          AWS.SQS.DeleteMessageBatchHttp,
          AWS.S3.PutObjectHttp,
        ),
      ),
    ),
  ),
);
