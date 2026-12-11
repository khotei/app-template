---
paths:
  - "**/*.ts"
  - "**/package.json"
---

# Naming: jobs and events

Other symbols: [naming-symbols.md](naming-symbols.md).

### job-or-event
- **Subject:** whether a new queue message is a job or an event.
- **Requirement:** two questions. Unheard, does something the user waits for never happen (the
  order is never packed)? Does its sender settle a refused send (fails the order)? Yes to either:
  a job, whose sender fails its record on a refused send. No to both: an event, whose refusal the
  sender ignores, as `send` already logs it. An event that answers yes by the owner's word is no
  precedent for a new message.
- **Purpose:** a required message sent as an ignorable event is lost with a log line
  ([decision](../../../docs/knowledge/decisions.md#jobs-as-queue-messages)).

### job-names
- **Subject:** a job's name.
- **Requirement:** `<Verb><Object>` in the glossary's words for the work it asks of its worker
  (`ShipOrder`), never after a method, its queue or one step of the work; its class's tag, its
  queue (`ship-order`) and its handler (`ShipOrderHandler.handle`) take that name.
- **Purpose:** one name follows the work from its sender to its handler.

### event-names
- **Subject:** an event's name.
- **Requirement:** `<Object><PastVerb>` for the fact its sender's commit made true
  (`OrderShipped`), never after a listener or the work one does; its class's tag, its queue
  (`order-shipped`) and its handler (`OrderShippedHandler.handle`) take that name, entered in its
  module's `<Module>QueueHandlers` by the class (`handlers.handle(OrderShipped, …)`), each listener
  it runs named for its own work (`notifyCustomer`).
- **Purpose:** a second listener is added without a new name or a change to the sender.

### deployed-message-keeps-its-wire
- **Subject:** a rename of a queue message's tag, a field or its queue's `name`, once a stage has
  deployed it (`OrderPlaced` → `OrderSubmitted`).
- **Requirement:** ask the owner first, naming the stages it touches: a new `name` is a new queue,
  and the next apply deletes the old one with its dead-letter queue and what they hold; a body
  queued under the old tag or field no longer decodes and dead-letters.
- **Purpose:** a refactor never drops work already queued; tsc agrees with any rename
  ([decision](../../../docs/knowledge/decisions.md#jobs-as-queue-messages)).
