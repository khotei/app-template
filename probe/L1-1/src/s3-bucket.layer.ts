import * as AWS from "@alchemy.run/aws";
import { S3Bucket } from "@app-template/packages/aws/s3";
import { Bytes, Effect, Layer, Option, Stream } from "effect";

/** `S3Bucket` over `S3.PutObject` and `S3.GetObject` bindings; one PutObject per put (no multipart). */
export const S3BucketFromBindings = (bucket: Effect.Effect<AWS.S3.Bucket, never, any>) =>
  Layer.effect(
    S3Bucket,
    Effect.gen(function* () {
      const b = yield* bucket;
      const putObject = yield* AWS.S3.PutObject(b);
      const getObject = yield* AWS.S3.GetObject(b);
      const notInProbe = () => Effect.die("not in the probe");
      return {
        put: Effect.fn("S3Bucket.put")(function* (key: string, content: Stream.Stream<Uint8Array, any>, options: any) {
          const body = Bytes.concat(Array.from(yield* Stream.runCollect(content)));
          yield* putObject({ Key: key, Body: body, ContentType: options.contentType }).pipe(Effect.orDie);
          return body.length;
        }),
        download: Effect.fn("S3Bucket.download")(function* (key: string) {
          const object = yield* getObject({ Key: key }).pipe(
            Effect.map(Option.some),
            Effect.catchTag("NoSuchKey", () => Effect.succeedNone),
            Effect.orDie,
          );
          if (Option.isNone(object)) return Option.none();
          const chunks = yield* Stream.runCollect(object.value.Body!).pipe(Effect.orDie);
          return Option.some({
            head: { contentType: object.value.ContentType ?? "", fileName: Option.none() },
            blob: Bytes.concat(Array.from(chunks)),
          });
        }),
        head: notInProbe,
        url: notInProbe,
        deleteMany: notInProbe,
      } as unknown as S3Bucket["Service"];
    }),
  ).pipe(Layer.provide(Layer.mergeAll(AWS.S3.PutObjectHttp, AWS.S3.GetObjectHttp)));
