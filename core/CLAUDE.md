# core

The backend's own code that runs as no process, each folder a workspace.

- `queues/` (`@app-template/queues`) is the app's queues: `AppQueues`, one chain of the queues, each
  listed once, their handlers in `queues/<module>/` and the services those read. The api sends
  through it, the workers handle by it and the stack creates the queues from it. It imports no app,
  only modules' entries and `/queues`, model entries, `/config` of the kernel and
  `packages/aws/queue`.
