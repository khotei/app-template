# L6's Shape, revised by its review's findings

The Shape of `user` with `identity` as its `shaper` (`opus high`) returned it on 2026-12-23,
revised by the 19 findings of [user-identity-shape-review.md](user-identity-shape-review.md)
as L6's Notes in `lab.md` decide them (344,392 tokens, 43 tool calls for the revision). It
replaces [user-identity-shape-draft.md](user-identity-shape-draft.md). Its five diffs are
kept beside this file under the names section 2 gives; where the report names a path in the
session's scratchpad, the file name alone is written here. Kept as returned; the decisions
on it are in `lab.md`, not here.

---

The draft is revised by the decided findings. The Shape below replaces it whole; its code, docs lines and rule line are in diffs at the end.

- **The reason given for keeping the use case that calls a use case does not decide it.** "The transaction stays inside `user`, and identity never learns there are two writes" is true of the service option as well. The text of `command-runs-in-its-use-case` is what favours option (a); question 1 says so.
- **The draft was wrong to remove the glossary entry Entity.** `kernel/data/file/file.entity.ts` still has one, so the entry now names the bucket's record alone.

## 1. The revised Shape

### Shape

The step is `user` with `identity`, built after L4 by one `implementer`. Paths starting `user/` and `identity/` are under `application/generic/`.

**Output.** Both modules take chat's layout.
- `UserRepository` takes and answers the model. `UserStore`, `user.entity.ts` and `services/facade/` go.
- Registering a user and recognising a browser are use cases.
- A user secret's hash is a checked, branded value.
- Unchanged: routes, cookie, user secret, stored rows, refusals, and what each route serves.

#### Already there

- **One step, not two.** `identity`'s only use of `user` is `UserStore`, which goes, so the two cannot change apart.
- **`user/domain/`**: `User`, `UserId` and `UserNotFoundError` stay. The entry's path and present names do not change, so chat's, `usage`'s and the apps' imports stay.
- **`identity/domain/`**: `IdentityClaims`, the type `UserSecret` and `randomBytesPerSecret` stay.
- **Tables**: no column, check or migration changes in `kernel/data/user/user.table.ts`.
- **Apps**: `apps/rest-api/identity/`, `apps/api/identity/identity-middleware.layer.ts` and `apps/e2e/api/identity.e2e.ts` are untouched.
- **Atomicity** already has its case through the public API: `apps/e2e/api/identity.e2e.ts:24`. So no case enters at a use case here, unlike L4.
- **Rule globs** for `infra/data`, `services` and `use-cases` already cover the new paths.

#### Decisions

1. **`POST /identity` is a command, so it gets a use case** (`command-runs-in-its-use-case`, strict).
   - `recognise` moves from `IdentityAuthenticator` to `RecogniseUserUseCase`.
   - Cost: the handler, `api.layer.ts` and the api's test layer name a second unit. The span is renamed too. See question 3.
2. **`open` — `first of its kind`: row 8, a use case that calls another module's use case.**
   - Searched: `git grep -n "yield\* [A-Za-z]*UseCase" -- application`, outside tests. It prints only `application/core/chat/controllers/user-chat-controller.ts:87-88`.
   - Nearest support: `cross-module-flow-is-one-use-case` lets a use case call "a module's own use case included". It was written for writes spanning two modules or more, which this is not.
   - Your sentence it bends (parts 75, 77): "a use case is the top level of execution; a class with I/O that any use case may call is a service". See question 1.
3. **The user and its credential are two writes in one transaction, ordered by `RegisterUserUseCase`** (`write-opens-no-transaction`). It replaces `UserStore.create`.
4. **The credential row gets no model and no repository.** `one-repository-per-record` gives a credential stored with its user to the parent's repository.
5. **Data model: `UserSecretHash`, a branded string of 64 lower-case hex digits** (`invariant-lives-in-the-schema`, strict).
   - Today Postgres alone checks the format, and any string compiles as a hash.
   - Stored text and table do not change.
6. **`open` — `UserSecret` keeps no schema.**
   - The strict clause it leaves open: "a brand is `Schema.brand` … where … a port or a use case takes the value" (`invariant-lives-in-the-schema`).
   - What the use case takes is any cookie text. A brand would live only between `generateSecret` and its hash.
   - You put off the same kind of brand for a message's text (part 148). The difference stays an open item, and the roadmap's item stays, reworded. Its line is under "For `Later`".
7. **`IdentityUnknownError` gets a `message`** (`error-carries-what-its-readers-read`, form). The wire is unchanged: it encodes to `{"_tag":"IdentityUnknownError"}`. The text holds no secret.
8. **The instruction lines follow your answer to L4's question 3.**
   - The Intent's No-go is "No edit of a rule or a `CLAUDE.md` line before the code is accepted".
   - This Shape puts each fact line in the commit that makes it false. If your answer there is no, they wait here too.
9. **Never deferred:** I found no new security hole, loss of stored data or irreversible contract.

#### Rows

| # | Unit | Change | Neighbour | Needs L4 first |
|---|---|---|---|---|
| 1 | `user/domain/user/user.util.ts` | + `UserSecretHash` | `application/core/chat/domain/chat/chat.model.ts:18` | no |
| 2 | `user/domain/user/user.model.ts`, `domain/index.ts` | + `UserCredential`; both names exported | today's `user/services/facade/user-store.service.ts:11` | no |
| 3 | `user/infra/data/user.repository.ts` | moved from `data/`; speaks the model; `user.entity.ts` goes | `application/core/chat/infra/data/chat.repository.ts:71-83` | no |
| 4 | `user/use-cases/register-user.use-case.ts` | new; replaces `UserStore.create` | `application/core/chat/use-cases/ask-message.use-case.ts:58` | no |
| 5 | `user/services/user-reader.ts` | new; replaces `UserStore.getOne` | `application/core/chat/services/chat-context-reader.ts` | no |
| 6 | `user/index.ts` | exports `UserReader`, `RegisterUserUseCase` | `application/core/chat/index.ts` | no |
| 7 | `identity/services/identity-authenticator.ts` | moved; + `generateSecret`; `recognise` leaves; `user-secret-bytes.ts` folded in | `application/core/chat/services/run-limiter.ts:18` | no |
| 8 | `identity/use-cases/recognise-user.use-case.ts` | new | `first of its kind` (Decision 2) | no |
| 9 | `identity/domain/identity/identity.model.ts`, `domain/index.ts`, `index.ts` | the message; the type `UserSecret` and the use case exported | rows 2 and 6 | no |
| 10 | `apps/api/api.layer.ts`, `apps/api/identity/identity.handler.ts`; `application/package.json` | provide and call the use case; + `"./user/testing"` | `api.layer.ts:40`; `"./usage/testing"` | no |
| 11 | the glob `application/*/*/data/**` in `.claude/rules/data/{models,repositories,tables}.md` and `.claude/rules/tests/backend.md` | removed: it then matches no file, which `make doc-lint` refuses | — | **yes** |
| 12 | `Keyed` (`packages/db/db-filter.ts:17`, `index.ts`), `FilterOf` (`kernel/data/relations.ts:35`) | removed: this step takes their last user | — | **`Keyed` only** |

#### Signatures

```ts
// user/domain
export const UserSecretHash = Schema.String.check(Schema.isPattern(/^[0-9a-f]{64}$/)).pipe(
  Schema.brand('UserSecretHash'),
)
export interface UserCredential { readonly kind: 'secret'; readonly hash: UserSecretHash }

// user/infra/data/user.repository.ts — key …/generic/user/infra/data/UserRepository
export interface UserWhere { readonly credentials: UserCredential } // the relation's name
export type UserCredentialFields = Types.Simplify<UserCredential & { readonly userId: User['id'] }>

insert: Effect.fn('UserRepository.insert')(function* () {
  const { row, set } = yield* SchemaRowCodec.makeInsert(User)({})

  yield* db.insert(users).values(row).pipe(DbQuery.orDie)
  return new User(set)
}),
insertCredential: Effect.fn('UserRepository.insertCredential')(
  (fields) => db.insert(credentials).values(fields),
  DbQuery.orDie,
  (stored, fields) => Effect.as(stored, fields),
),
// getOne: (where: UserWhere) => Effect<User, UserNotFoundError>

// user/use-cases/register-user.use-case.ts
const register = Effect.fn('RegisterUserUseCase.register')(function* (credential: UserCredential) {
  const user = yield* users.insert()
  yield* users.insertCredential({ ...credential, userId: user.id })
  return user
}, transaction.run)

// user/services/user-reader.ts
read: (credential: UserCredential) => Effect.Effect<User, UserNotFoundError>

// identity/services/identity-authenticator.ts
authenticate: (secret: UserSecret) => Effect.Effect<IdentityClaims, IdentityUnknownError>
generateSecret: () => Effect.Effect<{ readonly credential: UserCredential; readonly secret: UserSecret }>

// identity/use-cases/recognise-user.use-case.ts
const register = Effect.fnUntraced(function* () {
  const { credential, secret } = yield* authenticator.generateSecret()
  const user = yield* registrations.register(credential)
  return { claims: new IdentityClaims({ userId: user.id }), secret }
})
recognise: (secret: UserSecret) =>
  Effect.Effect<{ readonly claims: IdentityClaims; readonly secret: UserSecret }>
```

Library, read at the pin:
- `Schema.isPattern`: `repos/effect/packages/effect/src/Schema.ts:6947`
- `digestHex`: `repos/effect/packages/effect/src/crypto/Digest.ts:143`
- `randomBytes`: `repos/effect/packages/effect/src/crypto/SecureRandom.ts:61`

#### Tests

- **`recognise-user.use-case.test.ts`**: the unknown-secret case compares the registered credential with the hex SHA-256 of the secret returned.
  - **This is the one unit assertion that holds the pairing; no type does.**
  - With credential and secret taken from two `generateSecret()` calls, the type check passes and this case fails (1 failed, 48 passed). The right code gives 49 passed.
- **`identity`'s doubles**: each recorder answers `{ credentials, layer }`, with `layer` a `Layer.mock`. `layerIdentityTest` takes layers, as chat's does.
- **`user/__tests__/testing/`** has an entry `/testing` that exports `ada`. Identity's fixture builds `adaClaims` from it, and identity's two test files import `ada`.
- **`register-user.use-case.test.ts`** replaces the Store's test. Its recorder answers the credential's fields. New beside it: `user.util.test.ts` and `user-reader.test.ts`.
- **`user.repository.e2e.ts`** moves to `user/__e2e__/infra/data/`, with one `describe` each for `insert`, `insertCredential` and `getOne`. The first case makes one write.
- **The bad-hash case moves** to `kernel/data/__e2e__/user/user.table.e2e.ts`. That file held only the cascade case, so nothing is doubled. Its pair, "accepts every hex digit", moves with it. The unique-key and foreign-key cases stay, as they show `insertCredential` dying.
- **`apps/api`**: `ApiServiceMocks` gains `recognitions`.
- **Wording**: "signs in" becomes "recognised by" in the four new docs, `identity.model.ts` and `apps/api/__tests__/testing/api.test-layer.ts`. The glossary says "there is nothing to sign in to".

#### Docs and instructions

All are written out in `user-identity-instructions-v2.diff`, on top of L4's instructions diff. Line numbers are those of L4's text. `application/CLAUDE.md` goes from 114 lines to 106.

**`application/CLAUDE.md`**

| Lines | Commit | New text |
|---|---|---|
| `:16-20` | 1 | "- `user` holds `domain/`, `data/` (entities and repositories) and `services/facade/` (what the root `index.ts` exports), its service a `.service`; a file added to it follows its layout, and a queue of any module sits in its `infra/queues/`." (the rest as in L4) |
| `:25-26` | 1 | "- Inside user's layout, `domain/` and `data/` import none of its other folders; `services/` import `domain/` and `data/`." |
| `:55-56` | 1 | "`Authenticator`, it recognises a caller by a credential (`authenticate`) and makes a new one (`generateSecret`);" |
| `:7` | 2 | "- A module `application/<type>/<module>/` holds, each folder where it has such a unit," (the list as today) |
| `:16-20` | 2 | "- `__tests__/` mirrors a module, its support entry `/testing`. Only an entry is an `index.ts`, and every module's root one imports no workspace and no `@effect/*` package." |
| `:21` | 2 | "- Inside a module, `domain/` imports none of its other folders;" (the rest as today) |
| `:25-26` | 2 | goes |
| `:27` | 2 | "- Only a module's `infra/data/` imports `drizzle-orm`; …" |
| `:60-61` | 2 | "role: a setting, a package's or kernel part's `.client`, a script's `<topic>.service.ts`." |
| `:70` | 2 | "user's `User` with its credential, written by `RegisterUserUseCase`; usage appends each row alone." |
| `:81` | 2 | "- A repository codes rows only through `SchemaRowCodec`" |
| `:99-100` | 2 | "- A module's repository answers the model through `SchemaRowCodec`; its where is typed over the model's fields, a condition on a child row under its relation's name." |
| `:101-103` | 2 | goes, `Keyed` with it |

- **Need nothing here:** today's `:31` and the bullet on `Where.encode`. L4 already made both true of every module.
- **`kernel/CLAUDE.md:27`** (commit 2): "repository sits in the module that writes it. drizzle-kit reads only `kernel/data/*/*.table.ts`."

**`docs/knowledge/`**

| File | Commit | What changes |
|---|---|---|
| `architecture.md` | 1 | the older cut names `user` alone |
| | 2 | the older cut goes; the import table; the edge `identity` → `user`; the aggregates' table; the repository, table and entity rows |
| | 3 | `Keyed` leaves the list of `packages/db` |
| `database.md` | 2 | the hash is checked by the model too; entities are the bucket's alone; Stores, `Keyed` and `FilterOf` go |
| `glossary.md` | 1 | Identity; Facade names `user` alone |
| | 2 | Store and Facade go; **Entity stays, as the bucket's record**; Record, Data layer, Module entry, Customer–supplier, Repository |
| `roadmap.md` | 1 | identity's part of the recorders' item ends |
| | 2 | the L12 blank-line item ends; the `UserSecret` item loses its half on the hash and names the rule |

#### Examples

- **A browser is recognised**, seam `recognise-user.use-case.test.ts`
  - Given a secret a user holds, when it is recognised, then the answer is that user's claims and the same secret, and nobody is registered.
  - Given a secret no user holds, then one user is registered, and its credential is the hash of the new secret returned.
- **A user is never stored without its credential**, seams `register-user.use-case.test.ts` and `apps/e2e/api/identity.e2e.ts:24`
  - Given a credential, when a user is registered, then the user is written first and the credential second, under that user's id.
  - Given a database that refuses the credential, when `POST /identity` runs, then no user row is left.
- **Only the hash is stored**, seams `identity-authenticator.test.ts` and `user.util.test.ts`
  - Given a generated secret, then it decodes to 32 bytes, and its credential holds only its hex SHA-256.
  - Given 64 upper-case hex digits, then they are no `UserSecretHash`.

#### Assumed

- `[N:ai] Assumed:` **what `user` publishes for the read.** Options: (a) `UserReader`; (b) `UserRepository` itself, one file fewer. Pick (a): (b) lets another module insert a user with no credential. Units: rows 5 and 6.
- `[N:ai] Assumed:` **who makes a new secret.** Options and cost:
  - (a) `generateSecret` on the authenticator adds a **verb** to the `Authenticator` line.
  - (b) A hashing service adds a **role** to the closed list, and a third unit.

  Pick (a): the hash stays defined once and private. Units: row 7.
- `[N:ai] Assumed:` **what the two inserts take and answer.** `insert()` takes nothing, as every field of a user is minted there. `insertCredential` answers its fields, as `write-names-its-rows` asks. Cost: no caller reads that answer today. Units: row 3.
- `[N:ai] Assumed:` **the name `RecogniseUserUseCase`.** The other option was `RecogniseIdentityUseCase`. The glossary says identity "recognises a user by their user secret". Units: row 8.

#### Questions

**1. `[Q:ai]` May identity's use case call user's use case?**

Two texts pull apart: your sentence in Decision 2, and `command-runs-in-its-use-case`, which says every write of an aggregate but a plain act's "is a step of such a use case".

- **(a) Keep it** (recommended; the draft is built so). `RecogniseUserUseCase` calls `RegisterUserUseCase`.
  - Cost: a use case is no longer entered only from outside `application/`.
  - It needs one line in `command-runs-in-its-use-case`, which keeps your sentence true inside a module:
    > A use case of one module that needs another module's command calls that module's use case, as a use case above modules does; inside one module a use case calls no other use case.
- **(b) The registration is a service**, for example `user/services/user-registrar.ts`.
  - Cost: a new role in the closed list (`Registrar`, `register`).
  - The transaction would open in that service, as `UserStore` does today. `write-opens-no-transaction` allows that, as it leaves the unit to the flow. `command-runs-in-its-use-case` gives the transaction and the order of the writes to a use case, so it needs an exception.
  - Rows 4, 6 and 8 and their tests change name and folder.
- **(c) Other forms fail a rule.** Identity's use case opening the transaction itself would teach it that a registration is two writes. One statement over both tables is refused by `write-opens-no-transaction`.

Under both (a) and (b) the transaction stays inside `user`, so that does not decide it. I recommend (a) because it follows the strict rule's text and needs one line, where (b) needs a role and an exception. Do we take (a)?

**2. `[Q:ai]` Is `UserSecretBytes` folded into the authenticator's file?**

I recommend yes: it is one line with one caller and holds no rule (`step-used-once-stays-in-its-flow`). `minimal-inside-each-unit` asks that a fold be put to you. If no, the file stays as it is. Fold it?

**3. `[Q:ai]` Does `recognise` become `RecogniseUserUseCase`, and does the `Authenticator` line gain the verb `generateSecret`?**

L4's question 3 covers when lines change, not this change of the closed list. I recommend yes: `command-runs-in-its-use-case` is strict, and L4 reads the price refresh the same way. If no:
- `recognise` stays on the authenticator, and that rule needs an exception for it.
- **Row 7:** `generateSecret` goes; the move and the fold stay.
- **Row 8** goes.
- **Row 9:** the two new exports go; the message stays.
- **Row 10:** the app's part goes; `"./user/testing"` stays.
- Question 1 then asks whether a service, the authenticator, may call `RegisterUserUseCase`, and (b) becomes the nearer fit.

Do we do it so?

#### For `Later`, for the main session to write

- `UserSecret` (`application/generic/identity/domain/identity/identity.model.ts`) has no brand, where `invariant-lives-in-the-schema` asks one of a value a use case takes (`RecogniseUserUseCase.recognise`); with part 148's text of a message. Its two ends: a brand between `generateSecret` and the hash, the presented text under a plain type of its own; or an Applicability detail for a credential as presented, on the owner's word.
- For L5: `CredentialColumns` (`kernel/data/user/user.table.ts:35`) is read only by its table's e2e after L6, as `ChatColumns` (`kernel/data/chat/chat.table.ts:46`) is today; settled once for both.
- For L5: "signed in" stays in `apps/api/__tests__/chat/chat.handler.test.ts:37` and in the fixture's name `signedIn`, where the glossary says "recognised".

#### Commits, in order

1. **`identity` in chat's layout:** rows 7 to 10 over today's `UserStore`, `user`'s `/testing` entry with `ada`, their tests and docs lines.
2. **`user` in chat's layout:** rows 1 to 6 and 11, identity's calls re-pointed, the table's e2e, their docs lines. Row 11 cannot wait: `make doc-lint` refuses the dead glob.
3. **What no longer has a user:** row 12 and its docs line; and, on your yes to question 1, the rule's line.

#### Visible check

```
make review-rules BASE=main
bun --bun vitest run --project unit application/generic apps/api
make test-e2e
make check
git grep -nE "UserStore|UserEntity|Keyed|FilterOf|services/facade" -- application apps kernel packages   # nothing
```

The last one covers `application/CLAUDE.md`. In my copy, with all the diffs applied, it prints nothing.

#### What is added, and what is lost without it

- `UserSecretHash`: any string, a raw secret included, compiles as a hash.
- `UserReader`: `identity` reaches the repository's raw writes.
- `RegisterUserUseCase`: no unit holds the transaction.
- `RecogniseUserUseCase`: a command's order sits in a role service.
- `generateSecret`: the hash is defined twice.
- The error's message: a log line names no cause.
- `"./user/testing"`: the same user is built in two fixtures.

No timeout, retry, cap or option is added.

#### Size

| | Files | Added | Removed |
|---|---|---|---|
| Source, with `application/package.json` | 20 | 266 | 216 |
| Tests | 17 | 484 | 354 |
| Docs and instructions | 6 | 92 | 138 |
| Rows 11 and 12 | 7 | 3 | 26 |

From `git diff --shortstat` in my copies, with `-M50` for the first two rows. This is one step.

#### Bugs a test or a user could see today

This step ends only the last one.

- `apps/api/identity/identity.handler.ts:30`: a form on another site can post to `POST /identity` and replace a visitor's user. On the roadmap (security-hardening).
- The same route creates users without limit. On the roadmap (identity-cost).
- A client that aborts after the commit and before `Set-Cookie` leaves a user nobody holds. Read, not run.
- **Ended:** `insertCredential` takes any string as a hash, and only Postgres refuses it. No caller does it today.

### What I ran

| Tree | Type check, lint, format | Unit tests |
|---|---|---|
| `HEAD` with rows 1 to 10 | clean | 90 files, 555 passed |
| `HEAD` with commit 1 alone | clean | 88 files, 551 passed |
| L4's revision, rows 1 to 12, both instruction diffs | clean | 89 files, 544 passed |

- **E2e on a `postgres:18-alpine` container of my own, removed after:** 11 passed on `HEAD` with rows 1 to 10. Six are the repository's, three the table's, two are throwaway cases of `recognise` over the real layers (round trip, atomicity).
- **Docs lint** (`markdownlint-cli2` with the project's config) on the full stack: nothing but links into `docs/tickets/`, which the copy does not hold.

### Unverified

- `make test-e2e`, `make check` and `apps/e2e`: they need a stage.
- The e2e on top of L4's code: run on `HEAD` only.
- Commit 2 as a tree of its own on L4, with row 11 but without row 12.
- The rule line of question 1, as an instruction to an agent: no replay was run.
- L4's revision may still move; a change to `application/CLAUDE.md` or `database.md` there can stop my instructions diff from applying.
- Whether a dashboard reads the old span name `IdentityAuthenticator.recognise`.

## 2. The code

All in `/private/tmp/claude-501/s/081770698815/scratchpad/`. A restart can clear it, so copy the diffs to `research/l6/`.

| Diff | Applies on |
|---|---|
| `user-identity-v2.diff` (rows 1 to 10) | `HEAD`, and L4's revision |
| `user-identity-commit1-v2.diff` (commit 1 alone) | `HEAD` |
| `user-identity-instructions-v2.diff` | L4's two diffs and rows 1 to 10 |
| `user-identity-leftovers-v2.diff` (rows 11 and 12) | the same, after the instructions |
| `user-identity-rule-v2.diff` (question 1's line) | last, only on a yes |

- `git apply --check` passed for each: the first two in the tree, the whole stack in that order in a clean copy.
- While I worked, `HEAD` moved to `a8cc718523`; no code, `kernel/`, `packages/` or `.claude/` file of the tree differs from it.
- I changed nothing in the tree.
- Copies: `/private/tmp/claude-501/s/081770698815/scratchpad/user-identity-v2` and `/private/tmp/claude-501/s/081770698815/scratchpad/user-identity-v2-on-l4`.

## 3. The 19 findings

| Finding | End |
|---|---|
| R1 a use case calls a use case | to the owner, question 1; Decision 2, row 8 `first of its kind` |
| R2 `UserSecret` keeps no schema | left open: Decision 6 and a `Later` line |
| R3 the pairing is not asserted | fixed: `recognise-user.use-case.test.ts`, seen failing on the mispaired code |
| R4 instruction lines and the No-go | fixed: Decision 8, "Docs and instructions" and its diff |
| R5 `generateSecret` is a new verb | fixed: second `Assumed` line, question 3 |
| R6 `insertCredential` answers nothing | fixed: row 3, the use case's recorder |
| R7 `DbQuery.orDie` wraps the step | fixed: row 3 |
| R8 a literal spread into a literal | fixed: the case is rewritten in the table's e2e |
| R9 a `describe` per method | fixed: `user.repository.e2e.ts`; the bad-hash case moved to `user.table.e2e.ts` |
| R10 `ada` built twice | fixed: `"./user/testing"` |
| R11 "signs in" | fixed: the four docs and the two other places; the rest to `Later` |
| R12 recorders answer a `layer` | fixed: both recorders, `identity.test-layer.ts` |
| D1 the pairing is not asserted | fixed with R3 |
| D2 missing `application/CLAUDE.md` lines, the search | fixed with R4; "Visible check" covers the file |
| D3 the size of a "no" | fixed: question 3 |
| D4 `DbQuery.orDie` wraps the step | fixed with R7 |
| D5 a `describe` per method | fixed with R9 |
| D6 a literal spread into a literal | fixed with R8 |
| D7 `CredentialColumns` | left outside: a `Later` line for L5 |
