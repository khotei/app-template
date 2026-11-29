import * as AWS from "@alchemy.run/aws";
import { Schema } from "effect";

export const Jobs = AWS.SQS.Queue("Jobs", { receiveMessageWaitTime: "20 seconds" });
export const Files = AWS.S3.Bucket("Files", { forceDestroy: true });

/** The app's queue contract: a definition names its queue and its message schema. */
export const JobQueue = {
  name: "jobs",
  schema: Schema.Struct({ id: Schema.String, text: Schema.String }),
};
