import * as AWS from "@alchemy.run/aws";

// oven/bun:1 pinned by its index digest (docker buildx imagetools inspect oven/bun:1, 2026-11-29).
export const BUN_IMAGE =
  "oven/bun:1@sha256:3aa040e5445efa09d75bb428a64ba50db13e2b3ac9b6b0c7f145615f62b2ee18";

// floci runs task containers on this machine: build for the host architecture.
export const runtimePlatform = {
  cpuArchitecture: process.arch === "arm64" ? ("ARM64" as const) : ("X86_64" as const),
  operatingSystemFamily: "LINUX" as const,
};

// Bridge mode: tasks get no ENI of their own (aws/src/ECS/Service.ts:1741-1743).
export const bridge = {
  networkMode: "bridge" as const,
  requiresCompatibilities: ["EC2" as const],
  launchType: "EC2" as const,
};

export const Cluster = AWS.ECS.Cluster("ProbeCluster", {});
export const Jobs = AWS.SQS.Queue("Jobs", { receiveMessageWaitTime: "20 seconds" });
export const Drained = AWS.S3.Bucket("Drained", { forceDestroy: true });
