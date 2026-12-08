---
paths:
  - "**/*.ts"
  - "**/package.json"
---

# Naming: jobs and events

Other symbols: [naming-symbols.md](naming-symbols.md).

### job-names
- **Subject:** a job's name.
- **Requirement:** `<Verb><Object>` in the glossary's words for the work it asks of its worker
  (`ShipOrder`), never after a method, its queue or one step of the work; its queue
  (`ship-order`), its `<Job>Queue` and the handler that ends it (`shipOrder`) take that name.
- **Purpose:** one name follows the work from its sender to its handler.

### event-names
- **Subject:** an event's name.
- **Requirement:** `<Object><PastVerb>` for the fact its sender's commit made true
  (`OrderShipped`), never after a listener or the work one does; its class's tag, which tells it
  apart on its module's event queue, and its handler (`OrderShippedHandler.handle`) take that
  name, entered in the queue's `QueueConsumer` by the class (`QueueConsumer.on(OrderShipped, …)`),
  each listener it runs named for its own work (`notifyCustomer`).
- **Purpose:** a second listener is added without a new name or a change to the sender.
