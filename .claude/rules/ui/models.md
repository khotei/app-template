---
paths:
  - "application/ui/**/*.ts"
  - "apps/web/**/*.ts"
---

# Effect UI: what an interface takes from the domain, and what it writes itself

### interface-writes-only-what-none-defines
- **Subject:** a model, a rule about a record (a policy, a status list, a check of a value) or an id
  that an interface's code needs.
- **Requirement:** it is the first of these that states the fact needed:
  1. for a rule, a status, an id or a value, the domain's, called or read as it is (a list of the
     open statuses beside a view → `OrderPolicy.isOpen(order)`); a policy whose type asks more than
     an interface holds is narrowed in the domain, not copied;
  2. one the interfaces already share;
  3. for a model the domain has, one derived from the domain's, of the fields a screen reads, each
     under the domain's name and in its place (`paymentStatus` → `order.payment.status`), with what
     the screen alone needs added to it. The api's answer is read as a row is: the repository turns
     it into this model through the model's own schema, not field by field, a field the screen
     adds given beside the answer's before that (`decode({ ...order, isPicked: false })`);
  4. its own, for what none of these states: a screen's state, a draft, what a user is told.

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
