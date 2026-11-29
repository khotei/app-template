import * as AWS from "@alchemy.run/aws";
import { SQSQueueEventSource } from "@alchemy.run/aws/Server/SQSQueueEventSource";
import { QueueConsumer } from "@app-template/packages/aws/queue";
import { S3Bucket } from "@app-template/packages/aws/s3";
import { Effect, Layer, Stream } from "effect";
import { HostProcess } from "./host.ts";
import { Files, JobQueue, Jobs } from "./infra.ts";
import { S3BucketFromBindings } from "./s3-bucket.layer.ts";

export class Worker extends HostProcess<Worker>()("Worker") {}

// No `fetch`: only the queue loop SQSQueueEventSource registers through ServerHost.run.
export default Worker.make(
  {},
  Effect.gen(function* () {
    const bucket = yield* S3Bucket;
    const reply = (message: { id: string; text: string }) =>
      Effect.logInfo(`replying to ${message.id}`).pipe(
        Effect.andThen(
          bucket.put(`replies/${message.id}`, Stream.make(new TextEncoder().encode(`reply to: ${message.text}`)), {
            contentType: "text/plain",
          }),
        ),
      );
    const consume = QueueConsumer.consume(JobQueue, [reply]);
    yield* AWS.SQS.consumeQueueMessages(yield* Jobs, (event) =>
      Effect.logInfo(`batch of ${event.Records.length}, SenderId ${event.Records.map((r) => r.attributes.SenderId)}`).pipe(
        Effect.andThen(consume(event as any)),
      ),
    );
    return {};
  }).pipe(
    Effect.provide(
      Layer.mergeAll(
        Layer.provideMerge(SQSQueueEventSource, Layer.mergeAll(AWS.SQS.ReceiveMessageHttp, AWS.SQS.DeleteMessageBatchHttp)),
        S3BucketFromBindings(Files),
      ),
    ),
  ),
);
