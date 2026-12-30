---
paths:
  - "api/**/*.ts"
  - "domain/**/*.ts"
  - "application/**/*.ts"
  - "apps/**/*.ts"
  - "core/**/*.ts"
  - "e2e/**/*.ts"
  - "kernel/**/*.ts"
  - "packages/**/*.ts"
  - "runtime/**/*.ts"
  - "scripts/**/*.ts"
---

# Module edges: toward stability, no interface before a second implementation

### depend-toward-stability
- **Subject:** any import from one module to another, the module's test support included.
  Subdomain types: core is where the business competes; supporting is needed to deliver the
  service but is not why customers choose it; generic is a problem the industry solves in a
  reusable way. The type says where the business invests, not how important a module is.
- **Requirement:** a module depends only on modules of a type at least as stable as its own:
  generic is the most stable, then supporting, then core, the most volatile.
- **Applicability:** where the project's instructions assign each module a type; a codebase that
  does not classify its modules has no such order.
  - A module's type is the first yes of three questions: do customers choose the product for it?
    core; does the industry solve it in a reusable way, bought or adopted? generic; otherwise
    supporting. Complexity and volatility are signals, not tests.
  - An import against this order stays only where the project's instructions for the importing
    folder name it and why.
- **Purpose:** a change in a volatile module stays out of the stable ones, as core domains change
  most; a stable module that imports a volatile one changes with it.
- **Tier:** strict

### no-interface-before-a-second-implementation
- **Subject:** a service over a client or over a storage access (a language model, a bucket, a
  payment gateway, a repository), and any interface declared in front of it. A client is a
  library's object that talks to an outside system; a port is an interface a module's flows
  declare, in the domain's words, for something outside that two or more implementations fill.
- **Requirement:** no separate interface stands in front of its one implementation: it is its own
  service with its construction, a test provides another construction of that service, and the
  port comes with the second real implementation.
- **Applicability:**
  - A repository is what a service needs: the service calls it directly, never through a port
    with an adapter over it.
  - A generic base made for any module to extend under its own key (a key built over a type
    parameter) is no interface over one implementation, however many modules extend it today.
- **Purpose:** an interface over one implementation repeats its methods and gains no substitution
  a test does not already have.
- **Tier:** form
