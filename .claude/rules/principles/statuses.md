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

# Statuses: typed status moves, unions by status

### status-move-is-a-typed-function
- **Subject:** a change of a record's status, and the write that stores it. A status is a stored
  lifecycle field with a closed set of moves; a move is one allowed change from one status to the
  next, an arrow of the life cycle; a refusal is a typed failure a user can reach, from a check
  before a write.
- **Requirement:** each move is one pure function that takes the record as the variant it leaves,
  or as the union of the variants whose moves share one target
  (`moveToCancelled(open: PlacedOrder | PackedOrder): CancelledOrder`), and returns the variant it
  reaches, so a move from a status the set does not allow fails to compile. The write that stores
  it takes the move's result and sets nothing beside it but the times its model stamps. Before a
  move, the record is narrowed to the variants the move takes, and any other is answered with a
  typed failure named for what refuses (`OrderShippedError`).
- **Applicability:** a status field with a closed set of moves; other decisions are plain business
  rules. A record whose fields do not differ by status, and so is no union, keeps its status as a
  field, and its move is a pure function that checks the status it leaves against the closed set
  of moves, a move the set does not allow being a defect. Where the write's type accepts any
  variant, review holds that its value came from a move.
- **Purpose:** a caller holds a union's record in the status it read, so a move from another status
  is a type error, not a defect found in a run; on any other record it is that defect, never a
  stored status; a user's refusal gets a typed answer instead of a crash.
- **Tier:** strict: a move typed from its variant, the record narrowed to it before the move, or on
  a record that is no union checked against the closed set, the write taking its result, a refusal
  a user can reach typed; form: the refusal's name.

### fields-by-status-are-a-union
- **Subject:** a model whose fields differ by its status, or by a fixed kind of its own (an order
  placed online or in a shop): a field one case fills and another leaves empty, or one whose type
  of value changes with the case.
- **Requirement:** the model is a union of one variant per case, discriminated by that status or
  kind, each variant declaring the fields its case holds as present and keeping every other field
  as one that never holds a value; never one record whose fields are each optional and whose
  status says which are filled.
- **Applicability:** a model stored or decoded into the domain; a schema of the wire, whose variant
  leaves out a key its case never fills, is outside this rule. A field every case holds alike is
  declared once and shared by every variant. How a choice over the variants is written is outside
  this rule.
- **Purpose:** a reader of a variant gets its fields present without a check, a status that should
  fill a field cannot be built without it, and a new status fails the type check at every choice
  over the variants.
- **Tier:** strict: one variant per case, a field its case never fills kept, holding no value;
  form: how the shared fields are declared.
