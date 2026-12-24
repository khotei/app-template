The sixth draft: `user` and `identity` in the form chat has since `L11.5` and `usage` since L4. Drawn over `15fb83128c`, brought to the tree's HEAD `b2e73053b9` (`L4.164`), where every diff applies and every check below ran. Files: `user-identity-shape-v6.diff` (code and tests, 28 files, +646 −457), `user-identity-docs-v6.diff` (6 files, +110 −133), `user-identity-rules-v6.diff` (2 files, +22 −27, not to land), `commits/commit-1.diff` and `commit-2.diff` (the first two cut by commit; both ways give one tree), `runs/`.

`Already there:` (neighbours at `b2e73053b9`)

- A repository that takes and answers its model: `insert` of one or a list (`application/core/chat/infra/data/chat.repository.ts:39`, `:139`; `application/supporting/usage/data/llm-price.repository.ts:27`, `:106`), `getOne` that fails not-found from the read alone (`llm-price.repository.ts:92`), `<Model>Insert = InsertOf<typeof Model>` (`chat.repository.ts:16`).
- `SchemaModel.generateMinted` (`packages/schema/schema-model.ts:59`), `SchemaRowCodec.encodeInsert` and `decodeOne` (`packages/schema/schema-row-codec.ts:127`, `:103`), `Where.encode` (`kernel/data/data-where.ts:78`), `DbTransaction.run`, `DbTransaction.layerTest`.
- A record made of its minted fields with no factory: `application/core/chat/controllers/user-chat-controller.ts:94-96`.
- Writes of one transaction in a use case, `transaction.run` as the last argument: `application/core/chat/use-cases/ask-message.use-case.ts:63`.
- The role `Reader`: `application/core/chat/services/chat-context-reader.ts:24`.

`Decisions:` what is picked, its cost, what settles it.

1. **The user secret, first, as nothing about it may be put off.** How it is made (32 bytes of `SecureRandom`, base64url), stored (its lower-case hex SHA-256 alone), compared (by Postgres, on the hash) and shown (never: a `Redacted`, and two errors that carry no key) is unchanged. I found no security hole, loss of stored data or irreversible contract in the step. Shown by one probe over the real layers on Postgres, green over the old code and over the draft (`runs/secret-round-trip.txt`), and by the unit case over a literal secret and its literal hash, kept as it was. Two wrong bodies the old tests let through (`runs/old-tests-wrong-bodies.txt`) now fail a case: one secret drawn once for every user, and a read that dies registering a user.
2. **`UserSecretHash`, a branded string of 64 lower-case hex digits, in `user`'s domain; `UserCredential` moves there.** Today any string compiles as a hash, a raw secret too. Settled by `invariant-lives-in-the-schema` (strict). The table keeps its own pattern, as a domain imports no kernel. Cost: were a hash ever refused, the defect would print the hash (never the secret); `Digest.digestHex` gives lower-case hex of 64 digits (`Digest.ts:143`, `Hex.ts:39`), so none is.
3. **The entity and the Store go; `UserRepository` takes and answers `User`.** Settled by parts 319, 354 and 383. Cost: `user`'s `data/` now imports its `domain/`, as usage's and chat's do.
4. **The credential gets no model and no repository.** `UserRepository.insertCredential` takes its row's three fields, one record, no list. Settled by `one-repository-per-record` (a row stored with its parent is part of the parent's kind of record) and part 355 (answer 7).
5. **`UserStore.create` becomes `RegisterUserUseCase.register`,** the two writes in one transaction. Settled by `command-runs-in-its-use-case` (strict) and `application/CLAUDE.md` ("A use case of one module sits in its `use-cases/`"). It bends the owner's sentence of parts 75 and 77: question 1.
6. **`User` gets no factory:** `new User(minted)`, as copying decides no rule (`business-rule-is-pure`; a new chat's neighbour above).
7. **`identity` reads a user through `UserReader`, not through the repository.** Published, the repository would hand another module its raw inserts, so a user with no credential would be one call away. Settled by `module-publishes-a-small-surface`; `unit-keeps-one-purpose` allows a unit that only forwards when it is a published surface.
8. **`recognise` stays on `IdentityAuthenticator`.** Moving it changes `apps/api`, which no part asks (part 394). It bends `command-runs-in-its-use-case`, by step 1 of `two-rules-pull-apart`. Cost: the command of `POST /identity` is found under a service's name, as today. A `Later` line.
9. **Dead code goes with its tests:** `Keyed` (`packages/db`), `FilterOf` (`kernel/data`), `SchemaRowCodec.makeInsert`. The step takes the last production caller of each (`minimal-inside-each-unit`). Cost: `makeRowWith` is left with one caller, `makeUpdate`; folding it is a `Later` line.
10. **A credential two registrations share is stopped by `credentials_pkey`,** in the write, as today (part 325; `concurrent-rule-is-a-guard-in-the-write`). Two requests at once with an unknown secret still make two users, each with its own secret, as today.
11. **`user` and `identity` keep `data/`, `services/facade/` and the `.service` suffix.** `user` gains `use-cases/` alone.

What the form costs, and the case that holds it:

- `users.insert` with no `insertCredential` compiles, as before: `RegisterUserUseCase`, "stores a new user … then the credential as theirs, …".
- `register` without `transaction.run` compiles: "of a credential another user holds dies and stores no user".
- A not-null column the model lacks is refused at Drizzle's `values`; one with a default in the database compiles, where the entity's full row refused it. No case holds that. `database.md` says it, and it is true of chat and usage already.

**Names**

| Unit | Was | Takes | Answers |
|---|---|---|---|
| `UserSecretHash` | `string` | — | 64 lower-case hex digits, branded |
| `UserCredential` | in `user-store.service.ts` | — | `{ kind, hash: UserSecretHash }`, a type of the domain |
| `UserRepository.insert` | the same, of `UserEntity` | a `UserInsert`, or a list | what it was handed |
| `UserRepository.insertCredential` | the same, of `CredentialColumns` | `UserCredentialInsert` | what it was handed |
| `UserRepository.getOne` | `selectOne`, and the Store's `getOne` | `UserWhere`, `{ credentials }` | `User`, or `UserNotFoundError` |
| `UserReader.read` | `UserStore.getOne` | the credential | the same |
| `RegisterUserUseCase.register` | `UserStore.create` | the credential | `User` |

**The flows**

```
POST /identity ─▶ IdentityAuthenticator.recognise(secret)
                    │ hashSecret: SHA-256 ─▶ UserCredential
                    ├─ UserReader.read ─▶ UserRepository.getOne ─▶ found ─▶ claims, the same secret
                    └─ IdentityUnknownError ─▶ 32 new bytes ─▶ their hash
                         └─ RegisterUserUseCase.register
                              BEGIN  insert(user)  insertCredential  COMMIT ─▶ claims, the new secret
```

*A registration* (`application/generic/user/use-cases/register-user.use-case.ts`)

```ts
const register = Effect.fn('RegisterUserUseCase.register')(function* (credential: UserCredential) {
  const minted = yield* SchemaModel.generateMinted(User)
  const user = yield* users.insert(new User(minted))
  yield* users.insertCredential({ ...credential, userId: user.id })
  return user
}, transaction.run)
```

The id and the time are generated once the transaction is open, right before the write.

*A read by a credential* (`application/generic/user/data/user.repository.ts`)

```ts
const row = yield* DbQuery.orDie(db.query.users.findFirst({ where: Where.encode(where) }))
const found = yield* SchemaRowCodec.decodeOne(User)(Option.fromUndefinedOr(row))
return yield* Effect.fromOption(found, () => new UserNotFoundError())
```

*Identity's side* (`identity-authenticator.service.ts`): three calls change.

```diff
- return { hash, kind: 'secret' } as const
+ return { hash: UserSecretHash.make(hash), kind: 'secret' }
- users.getOne({ credentials: credential })
+ users.read(credential)
- const user = yield* users.create(credential)
+ const user = yield* registrations.register(credential)
```

**Units**

| # | Unit | Change | Neighbour |
|---|---|---|---|
| 1 | `user/domain/user/user.model.ts`: `UserSecretHash`, `UserCredential` | new; moved | `ChatTitle`, `application/core/chat/domain/chat/chat.model.ts:14` |
| 2 | `kernel/data/__e2e__/user/user.table.e2e.ts` | the check's two cases come here from the repository's test | `kernel/data/__e2e__/llm/llm-price.table.e2e.ts:25` |
| 3 | `user/data/user.repository.ts` | speaks `User`; `selectOne` → `getOne` | `application/supporting/usage/data/llm-price.repository.ts:92`, `:106` |
| 4 | `user/data/user.entity.ts`, `user/services/facade/user-store.service.ts` | go | L4 did the same with usage's |
| 5 | `user/use-cases/register-user.use-case.ts` | new, in place of `UserStore.create` | `application/core/chat/use-cases/ask-message.use-case.ts:63` |
| 6 | `user/services/facade/user-reader.service.ts` | new, in place of `UserStore.getOne` | `application/core/chat/services/chat-context-reader.ts:24` |
| 7 | `identity/services/facade/identity-authenticator.service.ts` | reads row 6, calls row 5 | a service that calls another module's use case: first of its kind, searched: `git grep -n "yield\* [A-Za-z]*UseCase$" -- application`; inside a module, `user-chat-controller.ts:88-89` |
| 8 | `packages/db/db-filter.ts` (`Keyed`), `kernel/data/relations.ts` (`FilterOf`), `packages/schema/schema-row-codec.ts` (`makeInsert`) | go, with their docs and tests; `Where`'s and the codec's docs name a repository | — |
| 9 | test support: `user.test-fixture.ts` (`ada`, `adaCredential`), `identity.test-layer.ts` | new; over two doubles. `user.test-layer.ts` goes | `application/supporting/usage/__tests__/testing/llm-price.test-fixture.ts:25` |
| 10 | tests: `user.model.test.ts`, `user-reader.service.test.ts`, `register-user.use-case.test.ts`, `user.repository.e2e.ts`, `register-user.use-case.e2e.ts`, identity's | new, or rewritten per method | `recordLlmPriceWrites` and `llmPriceRefresherOver`, `llm-price-refresher.service.test.ts:21`, `:60`, the names' form |

**Signatures** (library lines: `repos/effect/packages/effect/src/`)

```ts
// domain/user/user.model.ts · Schema.isPattern: Schema.ts:6947; Schema.brand: Schema.ts:5370
const UserSecretHash = Schema.String.check(Schema.isPattern(/^[0-9a-f]{64}$/)).pipe(
  Schema.brand('UserSecretHash'),
)
interface UserCredential { readonly kind: 'secret'; readonly hash: UserSecretHash }

// data/user.repository.ts · Array.ensure: Array.ts:349; Option.fromUndefinedOr: Option.ts:833;
// Effect.fromOption: Effect.ts:2006; findFirst: repos/drizzle/drizzle-orm/src/pg-core/query-builders/query.ts:74
type UserInsert = InsertOf<typeof User> // packages/schema/schema-model.ts:32
type UserCredentialInsert = Types.Simplify<UserCredential & { readonly userId: User['id'] }>
interface UserWhere { readonly credentials: UserCredential }
insert: {
  <U extends UserInsert>(user: U): Effect.Effect<U>
  <U extends UserInsert>(users: ReadonlyArray<U>): Effect.Effect<ReadonlyArray<U>>
}
insertCredential: (credential: UserCredentialInsert) => Effect.Effect<UserCredentialInsert>
getOne: (where: UserWhere) => Effect.Effect<User, UserNotFoundError>

// services/facade/user-reader.service.ts
read: (credential: UserCredential) => Effect.Effect<User, UserNotFoundError>

// use-cases/register-user.use-case.ts · Effect.fn: Effect.ts:15318
register: (credential: UserCredential) => Effect.Effect<User>

// identity: unchanged. Digest.digestHex: crypto/Digest.ts:143; randomBytes: crypto/SecureRandom.ts:61
```

`user/index.ts` exports `UserReader` and `RegisterUserUseCase`; `user/domain` gains `UserCredential` and `UserSecretHash`. `UserStore` and `UserWhere` leave the entry; no code outside `identity` read them. `User` has no constructor default on a stored column beyond its id and time.

**Examples** (each seen to fail under a wrong body, `runs/wrong-bodies.txt`: 29 bodies of the code and 2 of the table's check, none stayed green)

- Seam `UserSecretHash`. Given 64 lower-case hex digits, Then it is one. Given 63, 65, an upper-case digit or a `g`, Then it is refused.
- Seam `IdentityAuthenticator.authenticate`. Given a literal secret, Then the user is read by its literal hex SHA-256. Given one no user holds, Then `IdentityUnknownError`.
- Seam `IdentityAuthenticator.recognise`. Given a secret a user holds, Then their claims and the same secret, and no registration. Given an unknown one, Then a registration under the hash of a new 32-byte secret, which is answered.
- The same seam. Given an unknown secret twice, Then two secrets and two hashes.
- The same seam. Given a read that dies, Then the same defect, and no registration.
- Seam `RegisterUserUseCase.register`. Given a credential, Then a user with a UUIDv7 id at the clock's time is inserted, then the credential under that id. Given a second one a second later, Then another id and the later time.
- The same seam, on Postgres. Given a credential another user holds, Then it dies and no second user is stored. Given two at once with one credential, Then one user is stored and the other dies.
- Seam `UserRepository.insert`, on Postgres. Given a list with an id a user has, Then it dies and stores none. Given an empty list, Then none.
- Seam `UserRepository.insertCredential`, on Postgres. Given a credential another user holds, Then `UniqueViolation` on `credentials_pkey`. Given a user no row holds, Then the foreign key refuses it.
- Seam `UserRepository.getOne`, on Postgres. Given Ada's and Bob's credentials stored, Then Bob's finds Bob. Given Ada's alone, Then Bob's fails `UserNotFoundError`, whose message names no key.

**Assumed**

- `[N:ai] Assumed:` (`decided`, parts 319, 354, 383) **does `user` keep its entity and Store?** No. Touches rows 3, 4. Other option: keep them as "the older form"; every other module has dropped it.
- `[N:ai] Assumed:` (`decided`, `module-publishes-a-small-surface`, `unit-keeps-one-purpose`) **how does `identity` read a user?** Through `UserReader`. Touches rows 6, 7. Other option: the entry exports `UserRepository`; one unit fewer, and the raw inserts within reach of another module.
- `[N:ai] Assumed:` (`decided`, part 394) **does `recognise` become `RecogniseUserUseCase`?** The stale Shape's question 3. No. Touches row 7. Other option: yes, with `apps/api` and its test layer edited.
- `[N:ai] Assumed:` (`decided`, `minimal-inside-each-unit`) **does `UserSecretBytes` stay a file?** The stale Shape's question 2. Yes, as a fold is the owner's to order. Touches nothing.
- `[N:ai] Assumed:` (`decided`, part 394) **does `IdentityUnknownError` get a `message`?** The stale Shape's Decision 7. No: nobody asked, and `docs/knowledge/roadmap.md` says it stays empty. Touches nothing.
- `[N:ai] Assumed:` (`open`) **does the read by a user's id stay?** No: no production code asks it, and `UserWhere` has the one key. Touches row 3. Other option: a where of either key, held by tests alone.
- `[N:ai] Assumed:` (`open`) **does `makeInsert` go now?** Yes. Touches row 8. Other option: leave it for the `Later` line on `makeUpdate`; an exported unit no code calls until then.

**Questions**

1. `[Q:ai]` **May a service of `identity` call `user`'s use case?** Two texts pull apart. The owner's sentence (parts 75, 77): a use case is the top level of execution, and a class with I/O that any use case may call is a service. The strict rule: every write of an aggregate but a plain act's "is a step of such a use case". This is the stale Shape's question 1, still unanswered.
   - (a) As drawn: `RegisterUserUseCase`, called by `IdentityAuthenticator`. Cost: a use case entered from another module's service. `cross-module-flow-is-one-use-case` already lets a flow call "a module's own use case included".
   - (b) A service, `UserRegistrar.register`, in `services/facade/`. Cost: a new role in the closed list, and a transaction outside a use case, which the strict rule needs an exception for. Row 5 changes its name and folder, its body stays.
   - I recommend (a): it needs no exception and no new role. Do we keep (a)?
2. `[Q:ai]` **Is a user with its credential an aggregate?** (RD3 and G3 of L11's review.) `one-repository-per-record` reads the two as one kind of record, and an aggregate as two or more; `application/CLAUDE.md` and `architecture.md` list `User` with its credential among the aggregates. No code depends on it. The draft changes only the unit the two lines name. I recommend to leave the lists as they are: they say which invariant holds and who writes it. Do we leave them?

The two pages of the architecture guide settle neither, so neither is cited.

**Rules the step changes** (`user-identity-rules-v6.diff`; it applies after the code, the docs, L11's `domain-acts-rules-v5.diff` and L4's `usage-rules-v12.diff`). It lands on the owner's word; the code is green without it.

| Line | Edit | What the code costs until it lands |
|---|---|---|
| `application/CLAUDE.md`, the folders of `user`, `usage`, `identity` | the entity goes, `user` gains `use-cases/` | an agent would add an entity, or put a use case elsewhere |
| the same, what each folder imports | one sentence for `data/` of both modules; `use-cases/` imports `domain/` and `data/` | the line forbids the import row 3 makes |
| the same, roles; `SchemaRowCodec`; "Aggregates" | the Store and `makeInsert` go; `RegisterUserUseCase` is named | three lines name code that is gone |
| the same, "Data" | one line for every module; the entity's and `Keyed`'s line goes | the same |
| `kernel/CLAUDE.md`, where an entity sits | "in user" goes | the same |

`application/CLAUDE.md` is then 114 lines of its 120. On (b) of question 1, two of these lines name the service instead.

**What each added thing is for** (`behaviour-only-as-asked`)

| Added | Asked by | Lost without it |
|---|---|---|
| `UserSecretHash` | `invariant-lives-in-the-schema` | a raw secret compiles as a hash |
| `insert` of a list | part 354 (the form of every repository) | no production caller hands one: the form alone |
| `UserReader` | `module-publishes-a-small-surface` | `identity` holds the raw inserts |
| `RegisterUserUseCase` | `command-runs-in-its-use-case` | — |
| the integration case of a taken credential | parts 276 and 280 | the rollback is proven through the api alone |
| the cases of a dead read, of two secrets, of two ids | the lessons of L4's build | three wrong bodies stay green |

**What a user or an operator can see.** A user: nothing. An operator, in the traces alone (commit 2; asked by parts 354 and 383, as `L4.161`):

1. `UserStore.create`, `UserStore.getOne` and `UserRepository.selectOne` go; `RegisterUserUseCase.register`, `UserReader.read` and `UserRepository.getOne` appear.
2. On an unknown secret, which every first visit is, two of `user`'s spans end failed, `UserReader.read` and `UserRepository.getOne`, where one did, `UserStore.getOne`: the repository's own read ended well before.

The SQL, the wire, the cookie, the logs' texts and the stored rows are the same. No migration.

**Visible check:** `bun --bun vitest run --project unit application/generic packages/schema packages/db kernel/data` passes, and `git grep -nE 'UserStore|UserEntity|\bKeyed\b|FilterOf|makeInsert' -- '*.ts' docs/knowledge README.md ':!repos'` prints nothing. The build's session also runs `make test-e2e`, which this draft may not.

**Commits** (each checked alone in a clean copy of `b2e73053b9`: type check, lint, format, unit tests, `make doc-lint`, all exit 0)

| # | Commit | Holds | Code | Docs that go with it | Unit tests |
|---|---|---|---|---|---|
| 1 | `:recycle: refactor` Give a secret's hash its type | rows 1, 2 | 11 files, +100 −60 | `roadmap.md` (the hash's half of an item, L12's item on a blank line) | 562 |
| 2 | `:recycle: refactor` Store users as whole models | rows 3 to 10 | 23 files, +561 −412 | `architecture.md`, `database.md`, `glossary.md` (Store goes, Entity is the bucket's), `roadmap.md`, `tooling.md`, `README.md` | 562 |
| 3 | `:memo: docs` | the rules, on the owner's word, after L11's and L4's | — | 2 files, +22 −27 | — |

Commit 2 names both items of the traces in its message; its type follows `L4.161`, which changed the same and no more. Reading order: `user.model.ts`, `user.repository.ts`, `register-user.use-case.ts`, `user-reader.service.ts`, the authenticator, their tests, then the dead code, then the docs.

**Cases removed or edited, by commit** (no claim is lost)

| # | Case that goes | What it held | The case that holds it now |
|---|---|---|---|
| 1 | user integration, "accepts a credentials.hash of every hex digit, through its check" | the check lets every digit in | `credentials`, "takes a hash of every lower-case hex digit through its check on hash", which also reads the row back |
| 1 | the same, "rejects a credentials.hash that is not lower-case hex, through its check" | the check refuses it | `credentials`, "refuses a hash that is not lower-case hex through its check on hash" |
| 2 | `UserStore.getOne`, "reads the user by the credential it holds and answers it" | the where; the decode | `UserReader.read`, "reads the user by the credential it is handed and returns them"; on Postgres `getOne`, "is the user that holds the credential, past another's" |
| 2 | the same, "of a credential no user holds fails UserNotFoundError" | the not-found | on Postgres `getOne`, "of a credential no user holds fails UserNotFoundError, past another's" |
| 2 | `UserStore.create`, "stores a new user with a UUIDv7 id at the clock time, then its credential, and answers the user" | the id, the time, the order, the answer | `register`, "stores a new user with a UUIDv7 id at the clock time, then the credential as theirs, and returns the user" |
| 2 | user integration, "selects an inserted user back by its id and by its credential" | the round trip | `insert`, "of a user stores it whole and returns it"; `getOne`, "is the user that holds the credential, …". By an id: the query goes |
| 2 | the same, "selects none for an unknown credential or id" | the absence | `getOne`, "of a credential no user holds …". By an id: goes |
| 2 | the same, "selects none for an id with another user's credential" | both keys hold at once | none: a where of two keys no longer exists |
| 2 | the same, "dies with a UniqueViolation …", "rejects a credential of a user no row holds, …" (edited) | the guard; the key | the same two under `insertCredential`, over models |
| 2 | identity, "… inserting none", "… creates a user holding only the hex SHA-256 of a new secret …" (edited) | no write; the hash alone stored | the same two, "… registering none", which now has a recorder in place of a mock that dies, and "… registers a user holding only …" |
| 2 | `makeInsert`, "makes a new record with its defaults and encodes its row" | the id and the times; the row | `SchemaModel.generateMinted`'s and `encodeInsert`'s own cases |
| 2 | the same, "dies on a value its variant refuses, the defect reading as its message" | the death and its text | `encodeInsert`, "dies on a value its variant refuses" |
| 2 | `SchemaField.Never`, "writes null on insert and decodes null back to none" (edited) | the null written | the same case, over `encodeInsert` |

**Size:** two modules in one step, as the brief sets, where rail 5 gives a step one. They cannot be cut: `identity` is the only reader of what `user` publishes, and its own change is three calls. One build holds it.

**For `Later`**

- `recognise` as `RecogniseUserUseCase`, with `apps/api` edited (Decision 8).
- `UserSecret` has no schema, so any cookie text is hashed and looked up; its roadmap item stays, less the hash's half.
- `UserSecretBytes` is one line with one caller: a fold to put to the owner.
- `user`, `identity` and `usage` keep the older layout (`services/`, `data/`, `.service`).
- D4: the body of `insert` now stands in six repositories; `insertWith` waits for the owner.
- D5: beside `makeUpdate` and `keepWritten`, `makeRowWith` now has one caller (`packages/schema/schema-row-codec.ts:69`).
- `CredentialColumns` (`kernel/data/user/user.table.ts:35`) is read by its table's test alone.
- The audit's T3: `apps/e2e/api/identity.e2e.ts` holds the rollback that `register-user.use-case.e2e.ts` now holds on its own seam; its removal belongs to the lab of the system tests.
- `database.md`'s titles "Schema and entity files" and "Entities and models" outlive the last table's entity; other pages link to them.

**What was run** (`runs/`)

- Each commit alone in a clean copy of `b2e73053b9`, the second over the first: `commit-1-checks.txt`, `commit-2-checks.txt`. The commit diffs, the whole ones, and the three rule diffs after them apply in turn, `make doc-lint` then exits 0 and `make link-check` finds no error (`apply-check.txt`). `make migration-check` and `make api-client-check` exit 0 on the draft.
- The user's integration suites and the `credentials` table on a Postgres 18 of my own, removed after: 8 of 8 at commit 1, 14 of 14 at commit 2 (`commit-<n>-postgres.txt`). The use case's file ten times over: 2 of 2 each time.
- The secret's round trip over `IdentityAuthenticator.layer` and Postgres, over the old code and the draft: a new 32-byte secret, one row holding its hash and nothing else, neither secret anywhere in the two tables, the same user recognised again, `authenticate` of an unknown one failing with no key, a second visitor given another user and another secret (`secret-round-trip.txt`, the probe with it; it is not in the diffs).
- 31 wrong bodies, each red (`wrong-bodies.txt`), and the calls the type check refuses (`type-refusals.txt`): a string as a hash, a user with no time, a credential with no hash, an empty where, a not-null column the model lacks.

**Unverified:**

- `make check`, `make test-e2e` and the system tests of `apps/e2e` were not run (not allowed here), so the api over the draft was not seen to answer. `apps/`, `shared/`, `openapi.json` and the migrations are in none of the diffs.
- The integration cases ran through a test setup of the draft's own, on a plain Postgres 18, not on `make test-e2e`'s stage.
- The two items of the traces are read from the code; no trace was recorded.
