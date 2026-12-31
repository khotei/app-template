---
paths:
  - "application/ui/**/*.ts"
  - "apps/web/**/*.ts"
---

# Effect UI: what an interface takes from the domain and its module, and what it writes itself

### interface-writes-only-what-none-defines
- **Subject:** a model, a rule about a record (a policy, a status list, a check of a value) or an id
  that an interface's code needs.
- **Requirement:** it is the first of these that states the fact needed:
  1. for a rule, a status, an id or a value, the domain's, called or read as it is (a list of the
     open statuses beside a view → `OrderPolicy.isOpen(order)`); a policy whose type asks more than
     an interface holds is narrowed in the domain, not copied;
  2. one the interfaces already share;
  3. for a model the domain has, one derived from the domain's, of the fields a screen reads, each
     under the domain's name and in its place (`paymentStatus` → `order.payment.status`), so the
     api's answer is that model as it comes and is never copied into it field by field. Where the
     model adds a field the screen alone needs, a repository reads it from the answer through the
     model's own schema, that field given beside the answer's (`decode({ ...order, isPicked: false
     })`);
  4. one written new, for what none of these states (a screen's state, a draft, what a user is
     told): in the module the interfaces share where another interface would repeat it, else beside
     the view that draws it.

  No function is declared that only calls a rule of the first two, on a value or on each item of a
  list (`OrderListPolicy.hasOpen(orders)` →
  `Arr.some(orders, (order) => OrderPolicy.isOpen(order))`).
- **Applicability:** Effect 4, where the project's instructions let an interface import the domain.
  A total table of what a screen shows for each status is the fourth, even where its rows match a
  policy's today; so is a check of a draft made of the domain's schema and bounds. Any other rule
  about a record that the domain lacks is written in the domain, and so is one over a list of them
  that two places need. A lambda handed to a combinator is
  no declared function; an accepted function is removed only as a proposal to the codebase's owner.
- **Purpose:** a status added or a rule changed in the domain reaches every screen with no second
  edit, and one shape everywhere lets one policy judge the stored record, the api's answer and what
  a screen shows.
- **Tier:** strict; form: the fields' names and places in the third.

### feature-starts-in-its-module
- **Subject:** what a feature of an interface does beside drawing: a read, an act, a text, a rule
  of what a screen shows or lets the user do.
- **Requirement:** what any other interface that draws the feature (a web, a terminal) would repeat
  word for word stands, with its tests, in the module the project's instructions name for what the
  interfaces share, whose entry gives apart each query, Command, rule and text one takes. The
  interface adds its components, their state and what its place alone says (when to read an order
  again, a table beside a web's view → `OrderScreenPolicy.findNextRead(screen)` in the module,
  called by the web's component).
- **Applicability:** effect/ui in Effect 4. The module takes what this feature needs, nothing for
  one to come. These stay in the interface:
  - a component with its Model, its messages, its subscriptions and the rules over that Model (a
    draft, a focus), while one interface draws it; once a second does, its logic alone moves;
  - a text of what the user does next there (`'Reload the page.'`).
- **Purpose:** the module is built first, and its tests prove a feature's rules before a screen
  exists; a second interface then writes its components alone.
- **Tier:** strict.
