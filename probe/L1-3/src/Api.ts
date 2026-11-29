import * as AWS from "@alchemy.run/aws";
import * as Effect from "effect/Effect";
import { HttpServerRequest } from "effect/http/HttpServerRequest";
import * as HttpServerResponse from "effect/http/HttpServerResponse";
import * as Layer from "effect/Layer";
import * as Stream from "effect/Stream";
import { BUN_IMAGE, bridge, Cluster, Drained, Jobs, runtimePlatform } from "./infra.ts";

export class Api extends AWS.ECS.Service<Api>()("Api") {}

export default Api.make(
  Effect.gen(function* () {
    const cluster = yield* Cluster;
    return {
      cluster,
      main: import.meta.url,
      image: BUN_IMAGE,
      port: 3000,
      cpu: 256,
      memory: 512,
      desiredCount: 1,
      runtimePlatform,
      ...bridge,
      loadBalancer: true,
      healthCheckPath: "/health",
    };
  }),
  Effect.gen(function* () {
    const send = yield* AWS.SQS.SendMessage(yield* Jobs);
    const get = yield* AWS.S3.GetObject(yield* Drained);
    return {
      fetch: Effect.gen(function* () {
        const request = yield* HttpServerRequest;
        const url = new URL(request.originalUrl);
        if (url.pathname === "/health") {
          return yield* HttpServerResponse.json({ ok: true, port: process.env.PORT });
        }
        if (request.method === "POST" && url.pathname === "/enqueue") {
          const text = url.searchParams.get("text") ?? "hello";
          const sent = yield* send({ MessageBody: text });
          return yield* HttpServerResponse.json({ messageId: sent.MessageId });
        }
        const drained = url.pathname.match(/^\/drained\/(.+)$/);
        if (drained) {
          const body = yield* get({ Key: drained[1]! }).pipe(
            Effect.flatMap((out) => Stream.mkString(Stream.decodeText(out.Body!))),
            Effect.catchTag("NoSuchKey", () => Effect.succeed(undefined)),
          );
          return body === undefined
            ? yield* HttpServerResponse.json({ drained: false }, { status: 404 })
            : yield* HttpServerResponse.json({ drained: true, body });
        }
        return yield* HttpServerResponse.json({ error: "not found" }, { status: 404 });
      }).pipe(Effect.orDie),
    };
  }).pipe(Effect.provide(Layer.mergeAll(AWS.SQS.SendMessageHttp, AWS.S3.GetObjectHttp))),
);
