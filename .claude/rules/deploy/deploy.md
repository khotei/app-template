---
paths:
  - "runtime/**"
  - "apps/server/**"
  - "apps/workers/**"
  - "application/core/queues/**"
  - "application/core/modules/*/*/infra/**"
  - "e2e/**"
  - "application/core/kernel/**"
  - "application/core/packages/aws/**"
  - "application/core/packages/db/**"
  - "scripts/**"
---

# Deploy: a resource in the scope that closes it, a stack value at the plan

### disposable-resource-in-the-scope-that-closes-it
- **Subject:** code that acquires a resource with a finalizer (a pool, a connection, a stream, a
  temporary database, bucket or queue), and the scope it acquires it in: what a runtime closes at
  the end of a span of work, running the finalizers registered in it.
- **Requirement:** a close sure to run releases it, never code by hand:
  - it is acquired in a scope whose close is sure to run and which lasts as long as it is used;
  - on a host whose init scope may never close (a serverless instance), the init resolves services
    and settings and acquires nothing with a finalizer; each invocation acquires such a resource in
    its own scope;
  - a resource an object store keeps open past a crashed process (an incomplete multipart upload)
    also has the object store's own expiry (a bucket rule that aborts incomplete uploads).
- **Applicability:** any runtime with scoped acquisition (a scope object, `using`,
  `try`/`finally`). In a test the case is the scope; which environment a case owns is outside this
  rule. A long-running server keeps its root scope for its whole life and may open one pool at
  start. The serverless case covers AWS Lambda and edge workers, and a process host that moves
  onto one of them.
- **Purpose:** a finalizer that never runs keeps a socket open while a function is frozen, and a
  cleanup by hand that a failure skips leaves state for the next case. A crashed process runs no
  finalizer, so only the object store can drop what it left open.
- **Tier:** strict.

### alchemy-stack-value-not-read-at-plan
- **Subject:** code an Alchemy plan evaluates (a function's init and each `Layer` built in it) that
  reads a value the stack owns, one the stack learns as it deploys: a resource's physical name,
  address, URL or credentials. The plan is the phase in which Alchemy runs a function's init on
  the deployer's machine to learn what it uses; a binding is a function's declared use of a
  resource, which grants the function that resource and gives it the resource's address where it
  runs.
- **Requirement:** it never reads such a value through Effect's `Config`: a deployed function takes
  it from the resource's binding, and a long-running process, which the plan never runs, takes it
  from what the stack hands it (an env file the stack writes, a command's environment).
- **Applicability:**
  - Alchemy 2 stacks that deploy functions, read through Effect 4's `Config`.
  - A value the code chose itself, which the stack only passes into the function's environment as
    it is (which handler a shared entry runs), is outside it: the code knows it before any deploy,
    so the deployer's shell holds no value the stack learns for the plan to bind in its place.
  - A secret or another setting only the operator knows (a log level), read by its unit's own
    construction, is outside it: the plan's read is how such a setting reaches the function.
  - Which unit supplies a setting at all is outside this rule.
- **Purpose:** during the plan, Alchemy answers each `Config` read from the deployer's environment
  and binds the value it found into the function's environment as a secret, so a stack-owned value
  read there ships the deployer's shell value, not the stack's.
- **Tier:** strict.
