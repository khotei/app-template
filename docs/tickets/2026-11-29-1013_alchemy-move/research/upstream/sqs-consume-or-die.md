<!-- Draft, not filed: upstream issues are collected until the lab's focus on them (lab.md › Knowledge). -->

Title: SQSQueueEventSource: one receive or delete error kills the whole process

🤖 **Claude:**

## What happens

In `2.0.0-beta.87`, and still on `main` at `449ba5c01d`, the consume loop of `AWS.Server.SQSQueueEventSource` ends in `Effect.forever(...).pipe(Effect.orDie)` (`packages/aws/src/Server/SQSQueueEventSource.ts:30-115`). Only the handler's result is caught (`Effect.exit`, `:98-100`). Any error from `ReceiveMessage` or `DeleteMessageBatch` becomes a defect:

```
ReceiveMessage fails ──▶ orDie ──▶ Effect.all over the runners fails fast
  (Runtime/Process.ts:104-120)  ──▶ process.exit(1) (Runtime/Bootstrap.ts:128-131)
```

So one queue's error stops the consumers of every other queue in the same process.

distilled's default retry covers throttling, server and network errors. Errors it classes as bad requests are never retried. One such error is `QueueDoesNotExist`, which shows up when a local emulator restarts and loses its queues.

## Where it hurts

- **ECS:** the service scheduler restarts the task, so the process comes back.
- **`alchemy dev` (`Command.Dev`, e.g. `bun --watch`):** the exit is only recorded as `invalidate` (`Command/Dev.ts:275-282`, `Local/LocalProvider.ts:68-75`). The process stays down until the next plan. Meanwhile an HTTP process in the same stack keeps accepting work that nobody consumes.

## Repro

1. A stack with a host process that consumes two queues through `SQSQueueEventSource`, under `alchemy dev` on floci.
2. Delete one of the queues: `aws sqs delete-queue --endpoint-url http://localhost:4566 ...`.
3. The process logs `Task bootstrap failed: QueueDoesNotExist` and exits. The other queue is no longer consumed either.

## Proposal

Let the caller decide. For example, an optional `receiveSchedule` (or `onReceiveError`) prop on `QueueEventSource`, used as `Effect.retry(schedule)` around the receive and delete calls. Keep today's behaviour as the default, so a missing queue still fails loudly in ECS.

The docs' `maxRetries` and `maximumRetryAttempts` (`website/.../event-sources.mdx:184-214`) cover handler failures only, so nothing covers this case today.

