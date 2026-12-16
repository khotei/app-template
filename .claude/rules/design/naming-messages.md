---
paths:
  - "**/*.ts"
  - "**/package.json"
---

# Naming: events

Other symbols: [naming-symbols.md](naming-symbols.md).

### event-names
- **Subject:** an event's name.
- **Requirement:** every queue message is an event, `<Object><PastVerb>` for the fact its
  sender's commit made true (`OrderShipped`), never after a listener or the work one does; work a
  sender wants done is named as the fact that calls for it (`OrderPlaced`, not `ShipOrder`); its
  class's tag, its queue (`order-shipped`) and its handler (`OrderShippedHandler.handle`) take
  that name, entered by its queue in the app's one chain of queues in `apps/queues`
  (`.handle(OrderShippedQueue, …)`), each listener it runs named for its own work
  (`notifyCustomer`).
- **Purpose:** a second listener is added without a new name or a change to the sender, and no
  message asks which of two kinds it is
  ([decision](../../../docs/knowledge/decisions.md#events-as-queue-messages)).

### deployed-message-keeps-its-wire
- **Subject:** a rename of a queue message's tag, a field or its queue's `name`, once a stage has
  deployed it (`OrderPlaced` → `OrderSubmitted`).
- **Requirement:** ask the owner first, naming the stages it touches: a new `name` is a new queue,
  and the next apply deletes the old one with its dead-letter queue and what they hold; a body
  queued under the old tag or field no longer decodes and dead-letters.
- **Purpose:** a refactor never drops work already queued; tsc agrees with any rename
  ([decision](../../../docs/knowledge/decisions.md#events-as-queue-messages)).
