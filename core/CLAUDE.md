# core

Of the backend's code that runs as no process, the queues and the generic packages, each folder a
workspace; its modules are in `application/`, its tables and configured clients in `kernel/`.

- `queues/` (`@app-template/queues`) is the app's queues: `AppQueues`, one chain of the queues, each
  listed once, their handlers in `queues/<module>/` and the services those read. The api sends
  through it, the workers handle by it and the stack creates the queues from it. It imports no app,
  only modules' entries and `/queues`, model entries, `/config` of the kernel and
  `core/packages/aws/queue`.
- `packages/` (`@app-template/core-packages`) holds `db` and `aws`, generic packages no interface
  takes, in the form `packages/CLAUDE.md` gives. They import the root's `packages/`, and neither
  imports the other.
