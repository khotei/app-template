Loads on every TypeScript file of the codebase's own source folders, tests and deployment code included, and on none of the vendored sources: `paths:` `application/**/*.ts`, `apps/**/*.ts`, `kernel/**/*.ts`, `packages/**/*.ts`, `runtime/**/*.ts`, `scripts/**/*.ts`.

# TypeScript: where a named function or fixed value lives, and how a static reaches its class

### operations-grouped-by-meaning
- **Subject:** an exported function that is no service's method, and a single fixed value (a
  number, a string, a duration) that one class of its file alone reads.
- **Requirement:** it is a static of a class. The function is a static of the group named for its
  meaning (`OrderLabel.build`), a group of one member included; a group is a class that holds
  only statics and is never instantiated. The value is a `static readonly` of the class that reads
  it, read as `OrderPolicy.maxLines`.
- **Applicability:** every folder, scripts and deployment code included. It does not hold for:
  - test support, whose place follows the tests that use it;
  - an unexported function, whose place follows how many flows use it;
  - a construction that provides a service to its dependants, whose form follows that service;
  - a factory named for what it makes, each call declaring or returning one instance: a class a
    caller extends, a resource a deployment stack declares, a component a UI framework renders,
    one per element of a list;
  - a list, a lookup table or an object literal;
  - a value read in its class's own `extends` expression, where the class is not yet defined;
  - a fixed value two units, a top-level function or another file read: a group of its meaning
    may hold it as a static, or the file as a top-level constant.

  A test that reads the value is not counted among its readers.
- **Purpose:** every operation of one meaning is found under one name, and the group's name at
  each call says what kind of operation it is without opening it; a value one class uses sits
  with the code that reads it and is found at that class.

```diff
- export const buildOrderLabel = (order: OrderFields) => …   // found only by a search
+ export class OrderLabel { static readonly build = (order: OrderFields) => … }
```

### static-calls-static-by-class-name
- **Subject:** the body of a static function (a static method, or a static field holding an
  arrow, a `function`, a generator or a function a library wraps) where it calls or reads another
  static of its own class.
- **Requirement:** it names the class (`OrderPolicy.ensureOpen(order)`, `OrderPolicy.maxLines`),
  never `this`.
- **Applicability:** every form of static function. It does not hold for a static field's
  initializer, evaluated once as the class is defined with `this` bound to it
  (`static readonly blank = this.build('')`); for an instance member, whose `this` is the
  instance; nor for a static a base class declares to act on whichever subclass it is called on.
- **Purpose:** a static written as a method, a `function` or a generator loses `this` once it is
  held as a value (`{ ship: OrderMove.ship }` in a table) and fails at the call; only an arrow
  keeps it. Naming the class works in every form, so neither the writer nor the reviewer has to
  know which form a static has, and any static may be held as a value.

## Derived, not written

- A business rule as a static of its kind's group: the rule that a business rule sits in its
  kind's group, plus `operations-grouped-by-meaning` (the group is a class of statics).
- A new group only where its folder holds none of that meaning: the rule of one concept, one form,
  found among the neighbours, plus `operations-grouped-by-meaning`.
- An exported piece of a business rule that leaves its flow: the rule of a step used once, plus
  `operations-grouped-by-meaning` (exported, so a static of its group).
- An entity file's exported shaping function (`build…`): `operations-grouped-by-meaning` alone; the
  group's name is a project fact.
- A table of behaviour by a closed key that holds statics as values: the total-table rule, plus
  `static-calls-static-by-class-name`, which is what lets such a static run from the table.

## Left out

- **DR 19's "a new group is added only where its folder has none of that meaning":** derived (above),
  so it is not stated twice.
- **DR 19's "a helper that one flow uses (unexported, beside it)":** the allocation moves it to the
  used-once step rule; here it is only named by kind ("an unexported function"), which also keeps
  sweep #44 (`private static` against a top-level helper, a verified two-way split, RC unit #9
  `kernel/llm/llm.client.ts`) out of this rule.
- **DR 19's "these stay module constants: a fixed value read by two classes, a module function or
  another file; a list or a lookup table":** rewritten as cases the rule does not cover, not as a
  form it demands. Read as a demand it flags accepted code that holds such values as group statics
  read in other files: `RunStatement.setColumns` (`application/core/chat/data/run.entity.ts:21`, a
  list read by the repository), `EntityOrder.newestFirst` (`kernel/data/data-entity-order.ts:3`),
  `AppEnv.fileName` (`kernel/config/app-env.ts:27`, read by `scripts/scripts-app-env.ts:6`). Seen by
  `git grep -nE "static readonly [a-z][A-Za-z]* = (\[|\{)"` and the scalar form of the same search.
  The one-class split the code does hold (sweep #3, verified: 4 statics read only by their class,
  3 exported constants read elsewhere) is the Requirement's value half; every one-class list or
  table found stays top-level (`chatStates`, `moveRunRules`, `refusalByKind`, `answerIdleLimit`),
  so the Requirement is narrowed to a single value.
- **"Module constant", "module function":** reworded "top-level constant", "top-level function",
  as "module" keeps the one sense of a business capability's folder.
- **DR 19's "A test may keep its own copy of an expected value":** dropped; what this rule needs is
  only that a test is no reader. Whether a test's copy is allowed belongs to the copy rule and the
  test rules.
- **TD's entity-file statics, the values half** ("an entity's shaping values are statics of a group
  named for their meaning"): only its function half is required here; a shaping list such as the
  columns an update may set is permitted as a group static, and its group's name is the project's
  fact line on entity files.
- **DR 20's example `Layer.effect(this, this.make)`:** replaced by a library-free initializer, so
  the folder needs no library to read; the case stays (`git grep -nw this` over own `.ts`: 39 lines
  of `Layer.<fn>(this` or `this.make`, plus the `this.layerNoDeps` initializers; every `this` in a
  static sits in a field initializer, none in a static function's body).
- **Considered for this folder, kept where the Homes table puts them:** the TypeScript half of
  `absence-spelled-by-its-kind` (an absent key under `exactOptionalPropertyTypes`, never
  `{ key: undefined }`, a cast or `!`; a value always present never optional) stays in the Effect
  folder's rule; "a utility type from `Types`, then type-fest" stays in `effect-module-for-the-shape`;
  `as const satisfies Record<Key, …>` stays the total-table rule's form; "an exported schema has a
  type of the same name" (RC §3 item 6) stays with the neighbours, as the allocation says. If the
  Effect folder is ever dropped whole, the first is the one that would move here.
