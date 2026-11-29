import { QueueSender } from "@app-template/packages/aws/queue";
import { S3Bucket } from "@app-template/packages/aws/s3";
import { Effect, Option } from "effect";
import { HttpServerRequest } from "effect/http/HttpServerRequest";
import * as HttpServerResponse from "effect/http/HttpServerResponse";
import * as Layer from "effect/Layer";
import { HostProcess } from "./host.ts";
import { Files, JobQueue, Jobs } from "./infra.ts";
import { QueueSenderFromBindings } from "./queue-sender.layer.ts";
import { S3BucketFromBindings } from "./s3-bucket.layer.ts";

export class Api extends HostProcess<Api>()("Api") {}

export default Api.make(
  {},
  Effect.gen(function* () {
    const queue = yield* QueueSender;
    const bucket = yield* S3Bucket;
    return {
      fetch: Effect.gen(function* () {
        const request = yield* HttpServerRequest;
        const url = new URL(request.originalUrl, "http://host");
        if (url.pathname === "/health") return yield* HttpServerResponse.json({ ok: true, pid: process.pid });
        if (request.method === "POST" && url.pathname === "/messages") {
          const id = crypto.randomUUID();
          yield* queue.send(JobQueue, { id, text: url.searchParams.get("text") ?? "hello" });
          return yield* HttpServerResponse.json({ id }, { status: 202 });
        }
        const reply = url.pathname.match(/^\/replies\/(.+)$/);
        if (reply) {
          const found = yield* bucket.download(`replies/${reply[1]}`);
          return Option.isNone(found)
            ? yield* HttpServerResponse.json({ reply: null }, { status: 404 })
            : yield* HttpServerResponse.json({ reply: new TextDecoder().decode(found.value.blob) });
        }
        return yield* HttpServerResponse.json({ error: "not found" }, { status: 404 });
      }).pipe(Effect.orDie),
    };
  }).pipe(Effect.provide(Layer.mergeAll(QueueSenderFromBindings({ jobs: Jobs }), S3BucketFromBindings(Files)))),
);
