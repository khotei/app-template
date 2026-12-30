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

# Effect: invariants in the schema, absence by its kind, secrets, annotations

### invariant-lives-in-the-schema
- **Subject:** a constraint on one value: a format, a range, a closed set and its subsets, a brand
  that keeps one identity from mixing with another of the same primitive, a default.
- **Requirement:** it is declared on the value's Effect schema, in the form for its kind, so that
  construction and every decode enforce it:
  - a check is a schema check (`Schema.isTrimmed()`, `Schema.isPattern(…)`);
  - a rule of the domain that two fields or more share (a text's bound, a code's pattern) is
    declared once: a named schema each field reuses (`const OrderCode = Schema.String.check(…)`),
    or, where the rest of their checks differ, the one constant their checks read; a check one
    field alone holds may stay inline on that field;
  - a brand is `Schema.brand`, never the `Brand` module, where two values of one primitive could
    be mixed (an id with another, an amount with its limit) or a port or a use case takes the
    value (a file name, a size);
  - a closed set is `Schema.Literals([...])`; a subset named in the code is `.pick([...])` of it,
    and a subset of a union's variants, whose discriminator no `Literals` declares, is outside
    this clause; a list of its members passed on as data is typed against the set
    (`as const satisfies ReadonlyArray<OrderStatus>`);
  - a default is the schema's own, its constructor's or, for a key an input may leave out, its
    decode's (`Schema.withDecodingDefault`), never a builder's; the stored value a new record alone
    starts with (a customer with no phone yet, the id and times generated for it) is no default,
    and what states it is outside this clause.

  A value past its schema's decode is not checked again by hand.
- **Applicability:** a value's own constraints, under Effect 4's `Schema`. A rule that relates
  several records or needs a read (a limit across a user's records) is a check in code. A
  storage's own declaration of a set (a database enum, the list an index's predicate reads) takes
  the storage's form; the row's decode carries it into the value's schema.
  - A union of literals that only checks literals the code writes
    (`'express' satisfies ShippingSpeed`), with no value of it decoded from input or computed at
    run time, is a type, as the library writes its own sets of options; once any value of it is
    decoded or computed, it is the schema's `Literals`.
- **Purpose:** one definition holds for every path that makes the value, a value past its decode
  is known valid, and a subset cannot name a value the set lacks. A constraint kept off the schema
  is checked on one path and skipped on another, which builds an invalid value.
- **Tier:** strict: the check, the brand, the closed set and the default declared on the schema
  (else another path builds an invalid value); form: which spelling holds them (`Schema.brand`,
  `Literals`, `.pick`, the typed list, a shared rule's named schema), the schema's name and file.

### absence-spelled-by-its-kind
- **Subject:** a value that may be absent.
- **Requirement:** each kind of absence has its one spelling:
  - a model's value that may be missing is an `Option`, `Schema.OptionFromNullOr(…)` where the
    row holds `null`; `null` exists only in a row and on the wire;
  - what a caller may leave out (a where's narrowing, a field its callee then states) is an absent
    key (`key?: T`, `T` the field's own type), never an `Option` made for it;
  - an object is built without the key by `UndefinedOr.map`
    (`{ id, ...UndefinedOr.map(note, (note) => ({ note })) }`), never with `{ note: undefined }`,
    a ternary on `undefined`, a cast or `!`;
  - a value always present is a required field, never `?` or `| undefined`.
- **Applicability:** TypeScript under `exactOptionalPropertyTypes`, with Effect 4's `Option`. A
  library's own types keep the spelling its API demands.
  - An object built as a library's input keeps the spelling the library's type declares: where
    that type admits `undefined` on a key (`key?: T | undefined`), the key may carry `undefined`,
    which the library accepts as no value. An object of the codebase's own type never does, as a
    key set to `undefined` is seen by `in`, by a listing of keys and by a spread, which overwrites
    a present value.
  - The cast and the `!` it bans are those that drop from a value's type an absence the type
    checker sees (`undefined`, `null`, an optional key), by `as`, `!` or a library's own cast. A
    cast that only restores keys a generic type loses, and makes present no key or value the
    checked type held as possibly absent, spells no absence and is outside this rule.
  - Where the type admits an absence the code knows cannot occur (an element read by index after
    a length check, a value a library types as optional), the value is read as an `Option`
    (`Arr.get`), narrowed by a check the type checker follows, or read by the library's own
    function that throws there (`Arr.getUnsafe(rows, 0)` on a count's one row), never by `!` or a
    cast.
- **Purpose:** `null`, `undefined` and `Option` never stand for each other, so a reader knows
  from the spelling which kind of absence a value has. A key set to `undefined` overwrites a
  present value in a spread, and a cast or `!` that drops an absence the type checker sees fails
  only at run time, where the value is used.
- **Tier:** strict: never `{ key: undefined }` on an object of the codebase's own type, never a
  cast or `!` that drops an absence the type checker sees, and a value always present is
  required; form: the `Option`, absent-key and `UndefinedOr.map` spellings.

### secret-is-redacted
- **Subject:** a value that must never be printed: the operator's secret, a password, an address
  that carries one, a caller's credential.
- **Requirement:** it is a `Redacted` from the decode or the generation that gives it
  (`Schema.Redacted(Schema.String)` in a `Config`, `Schema.RedactedFromValue(Schema.String)` over a
  plain value, `Redacted.make(…)`), and `Redacted.value` unwraps it only in the expression that
  needs the plain text (a client's option, a hash, a file of secrets), never into a constant kept
  for later; a value built from it is wrapped again.
- **Applicability:** not a file's text before its decode, a hash stored in its place, nor a value
  handed to another process over a channel that carries plain data alone (a test runner's provided
  context). An output made to show a development secret, as its doc says, unwraps it there. The
  module that writes a file of secrets builds that file's text plain, inside itself.
- **Purpose:** a `Redacted` prints `<redacted>` in a log, an error's text and `JSON.stringify`,
  where a plain string prints itself; a schema's JSON encoding writes it plain unless
  `disallowJsonEncode` is set.
- **Tier:** strict.

### json-schema-annotation-on-the-encoded-side
- **Subject:** an annotation that a generated JSON Schema or API document must carry.
- **Requirement:** it sits on the encoded side: `.annotate` on a schema with no transformation of
  its own, `Schema.annotateKey` on the key of a field checked by a `Schema.makeFilter` that states
  no JSON Schema, `Schema.annotateEncoded` on a transformation or a `Schema.Class`; a test reads it
  back from the generated document.
- **Applicability:** Effect 4 schemas a JSON Schema or an API document is generated from.
- **Purpose:** an annotation on such a filter, on a class or on a transformation's decoded side is
  dropped from the document without an error.
- **Tier:** form
