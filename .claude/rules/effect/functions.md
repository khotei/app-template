---
paths:
  - "**/*.ts"
---

# Effect: functions

Services: [services.md](services.md). Their layers: [layers.md](layers.md).

## Functions

### effectful-function-follows-llms
- **Subject:** an effectful function.
- **Requirement:** it follows `repos/effect/LLMS.md › Using Effect.fn and Effect.fnUntraced`. A
  service method's span is `'<Service>.<method>'`. An `Effect.fnUntraced` body is a generator.
- **Purpose:** a trace names each method by its service, and one form of function reads alike
  everywhere.

### whole-result-is-an-effect-fn-argument
- **Subject:** what applies to a function's whole result.
- **Requirement:** an extra argument of `Effect.fn`, taking the method's arguments after the
  effect if it reads them, never a `.pipe` around or at the end of its body, where one step's
  plumbing is piped onto that step ([composing.md](composing.md)); a body that only delegates is
  a lambda over the call
  (`Effect.fn('<Service>.<method>')((where: OrderWhere) => port.<method>(where))`).
- **Purpose:** the body holds the steps and the arguments after it what wraps them all, so
  neither hides in the other.

```diff
- const getOne = Effect.fn('OrderStore.getOne')((where: OrderWhere) =>
-   orders.selectOne(Where.encode(where)).pipe(       // the whole result, piped in the body
-     Effect.flatMap((row) => RowCodec.decodeOne(Order)(row)),
-     Effect.flatMap((found) =>
-       Effect.fromOption(found, () => new OrderNotFoundError({ id: where.id })),
-     ),
-   ),
- )
+ const getOne = Effect.fn('OrderStore.getOne')(
+   (where: OrderWhere) => orders.selectOne(Where.encode(where)),
+   Effect.flatMap((row) => RowCodec.decodeOne(Order)(row)),
+   (found, where) =>
+     Effect.flatMap(found, (order) =>
+       Effect.fromOption(order, () => new OrderNotFoundError({ id: where.id })),
+     ),
+ )
```

### variable-named-after-the-span
- **Subject:** the variable holding a method.
- **Requirement:** named after the span's last segment, a reserved word its plain synonym
  (`remove` for `'<Model>Store.delete'`), never with a model suffix.
- **Applicability:** a `<Root>Aggregator`'s method names the child model it creates
  (`create<Child>`), since the aggregate's children are its own work, not a neighbouring
  service's; an `<Actor><Root>Controller`'s names the child it reads, since a handler group holds
  one unit per resource
  ([one-controller-per-aggregate](../design/service-roles.md#one-controller-per-aggregate)).
- **Purpose:** a method that needs the model in its name is often doing a neighbouring service's
  work.

### composed-function-states-its-return
- **Subject:** the return type of an effectful function.
- **Requirement:** a module-level function another module composes states
  `Effect.fn.Return<A, E, R>` on the generator.
- **Applicability:** a helper used once, or a queue message's handler, whose `never` error
  the queue list's `handle` checks, stays inferred.
- **Purpose:** a change of the body that changes its errors or requirements fails at the
  function, not at a caller in another module.

### pure-builder-returns-the-model
- **Subject:** a pure builder that cannot fail.
- **Requirement:** it returns the model, not an `Effect`.
- **Purpose:** an `Effect` around a value that cannot fail makes every caller yield for nothing.
