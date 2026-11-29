import * as AWS from "@alchemy.run/aws";
import { QueueError, QueueSender } from "@app-template/packages/aws/queue";
import { SchemaCodec } from "@app-template/packages/schema";
import { Effect, Layer, Schema } from "effect";
import { HttpTraceContext } from "effect/http";

/** `QueueSender` over one `SQS.SendMessage` binding per queue, keyed by the definition's name. */
export const QueueSenderFromBindings = (queues: Record<string, Effect.Effect<AWS.SQS.Queue, never, any>>) =>
  Layer.effect(
    QueueSender,
    Effect.gen(function* () {
      const senders: Record<string, (r: AWS.SQS.SendMessageRequest) => Effect.Effect<unknown, unknown>> = {};
      for (const [name, queue] of Object.entries(queues)) {
        senders[name] = yield* AWS.SQS.SendMessage(yield* queue);
      }
      return {
        send: Effect.fn("QueueSender.send")(function* (definition: any, message: any) {
          const codec = Schema.fromJsonString(Schema.toCodecJson(definition.schema));
          const body = yield* SchemaCodec.encode(codec as any)(message);
          const span = yield* Effect.currentSpan.pipe(Effect.orDie);
          const { traceparent } = HttpTraceContext.toHeaders(span);
          yield* senders[definition.name]!({
            MessageBody: body as string,
            MessageAttributes: { traceparent: { DataType: "String", StringValue: traceparent } },
          }).pipe(Effect.mapError((cause) => new QueueError({ cause })));
        }),
      } as QueueSender["Service"];
    }),
  ).pipe(Layer.provide(AWS.SQS.SendMessageHttp));
