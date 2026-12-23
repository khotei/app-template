# L6's Shape after the fix pass of its second review

The Shape of `user` with `identity` as its `shaper` (`opus high`) returned it on 2026-12-23
(232,987 tokens, 31 tool calls for this pass), revised by the twelve findings of
[user-identity-shape-v2-review.md](user-identity-shape-v2-review.md) as L6's Notes in `lab.md`
decide them. It replaces [user-identity-shape-v2.md](user-identity-shape-v2.md). Its five
diffs are kept beside this file under the names section 2 gives; where the report names a
path in the session's scratchpad, the file name alone is written here. It is drawn on L4's
second revision (`../l4/usage-shape-v2.diff`, `../l4/usage-instructions-v2.diff`); its
section 5 says what L4's next revision moves. Kept as returned; the decisions on it are in
`lab.md`, not here.

---

The Shape below replaces v2 whole. All twelve decisions are carried out, and none is declined. There are now two commits, and each was built and checked as a tree of its own on L4's v2 diffs.

- **L4's next version:** I expect it to break one hunk of mine, the Aggregates line (section 5).
- **My mistake:** I moved my copy's `node_modules` to `/tmp` and ran `rm -rf /tmp/node_modules`. I did not check first whether a folder of that name was already there. `/tmp` holds no `package.json` or `bun.lock`, so I assume there was none.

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
   - Searched: `git grep -n "yield\* [A-Za-z]*UseCase" -- application`, outside tests. Today it prints only `application/core/chat/controllers/user-chat-controller.ts:87-88`.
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
8. **The instruction lines follow your answer to L4's question 3.** The Intent's No-go is "No edit of a rule or a `CLAUDE.md` line before the code is accepted".
   - **On a yes**, each line lands in the commit that makes the old one false. Question 1's rule line lands in commit 2, beside the call it explains.
   - **On a no**, the lines of `application/CLAUDE.md` and `kernel/CLAUDE.md` and question 1's rule line wait together for one commit after the code is accepted. Both commits stay clean under the docs lint without the `CLAUDE.md` lines (run).
   - **Row 11 cannot wait even then**, because `make doc-lint` refuses a glob that matches no file. A no needs that one exception.
   - `docs/knowledge/` is outside the No-go and lands either way.
9. **Never deferred:** I found no new security hole, loss of stored data or irreversible contract.

#### Rows

| # | Unit | Change | Neighbour | Commit | Needs L4 first |
|---|---|---|---|---|---|
| 1 | `user/domain/user/user.util.ts` | + `UserSecretHash` | `application/core/chat/domain/chat/chat.model.ts:18` | 2 | no |
| 2 | `user/domain/user/user.model.ts`, `domain/index.ts` | + `UserCredential`; both names exported | today's `user/services/facade/user-store.service.ts:11` | 2 | no |
| 3 | `user/infra/data/user.repository.ts` | moved from `data/`; speaks the model; `user.entity.ts` goes | `application/core/chat/infra/data/chat.repository.ts:71-83` | 2 | no |
| 4 | `user/use-cases/register-user.use-case.ts` | new; replaces `UserStore.create` | `application/core/chat/use-cases/ask-message.use-case.ts:58` | 2 | no |
| 5 | `user/services/user-reader.ts` | new; replaces `UserStore.getOne` | `application/core/chat/services/chat-context-reader.ts` | 2 | no |
| 6 | `user/index.ts` | exports `UserReader`, `RegisterUserUseCase` | `application/core/chat/index.ts` | 2 | no |
| 7 | `identity/services/identity-authenticator.ts` | moved; + `generateSecret`; `recognise` leaves; `user-secret-bytes.ts` folded in | `application/core/chat/services/run-limiter.ts:18` | 1 | no |
| 8 | `identity/use-cases/recognise-user.use-case.ts` | new | `first of its kind` (Decision 2) | 1 | no |
| 9 | `identity/domain/identity/identity.model.ts`, `domain/index.ts`, `index.ts` | the message; the type `UserSecret` and the use case exported | rows 2 and 6 | 1 | no |
| 10 | `apps/api/api.layer.ts`, `apps/api/identity/identity.handler.ts`; `application/package.json` | provide and call the use case; + `"./user/testing"` | `api.layer.ts:40`; `"./usage/testing"` | 1 | no |
| 11 | the glob `application/*/*/data/**` in `.claude/rules/data/{models,repositories,tables}.md` and `.claude/rules/tests/backend.md` | removed: it then matches no file | — | 2 | **yes** |
| 12 | `Keyed` (`packages/db/db-filter.ts:17`, `index.ts`), `FilterOf` (`kernel/data/relations.ts:35`) | removed: commit 2 takes their last user | — | 2 | **`Keyed` only** |
| 13 | the docs of `Where` and its `encode` (`kernel/data/data-where.ts:72-79`) and of `SchemaRowCodec` (`packages/schema/schema-row-codec.ts:92`) | name no caller | — | 2 | **yes** |

Row 13's texts:

```diff
-/** A service's `where`, model values alone, which its repository takes as Drizzle's filter object. */
+/** A where of model values alone, as Drizzle's filter object. */
-   * `where` as the filter object a repository takes: an `Option` of none …
+   * `where` as that filter object: an `Option` of none …
- * How a service codes a model's rows: a read's row decodes into the model, …
+ * The coding of a model's rows: a read's row decodes into the model, …
```

The second pair is mine: the method's doc named the same caller two lines below.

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

// identity/__tests__/testing/identity.test-util.ts, as commit 2 leaves it
/**
 * A helper: the hex SHA-256 of `secret`, by Web Crypto. Hashed by the service's `Digest`, an
 * expected value would repeat a mistake of the service's own hash, and its case would pass.
 */
export const hashOf = (secret: UserSecret) =>
  Effect.promise(() =>
    crypto.subtle.digest('SHA-256', new TextEncoder().encode(Redacted.value(secret))),
  ).pipe(Effect.map((digest) => UserSecretHash.make(Hex.encode(new Uint8Array(digest)))))
```

Library, read at the pin:
- `Schema.isPattern`: `repos/effect/packages/effect/src/Schema.ts:6947`
- `digestHex`: `repos/effect/packages/effect/src/crypto/Digest.ts:143`
- `randomBytes`: `repos/effect/packages/effect/src/crypto/SecureRandom.ts:61`

#### Tests

- **`recognise-user.use-case.test.ts`**: the unknown-secret case compares the registered credential with the hash of the secret returned.
  - **This is the one unit assertion that holds the pairing; no type does.**
  - With credential and secret taken from two `generateSecret()` calls, the type check passes and this case alone fails, in both commits (commit 1: 1 of 45; commit 2: 1 of 49).
- **One helper, `hashOf(secret)`**, in `identity/__tests__/testing/identity.test-util.ts`. Both identity test files call it.
  - **Name:** `verb-marks-the-kind-of-work` says "A test's own helper is named for what it gives: … a value it reads off the outcome (`totalsOf(rows)`)". The outcome is the secret; the helper gives its hash. `build` is that rule's verb for deriving a domain value. The neighbours are `rowOf` and `defectOf` in `chat.test-util.ts`.
  - Each case then states `{ hash: yield* hashOf(secret), kind: 'secret' }`, so the expected value names its own fields.
  - **Commit 1:** it answers a plain `string`, as `UserSecretHash` does not exist yet. **Commit 2:** it gains the import and `UserSecretHash.make(…)`; the calls in the cases do not change.
  - The literal `sentSecretHash` stays in the authenticator's test: one hash stated by value, independent of any code.
- **`identity`'s doubles**: each recorder answers `{ credentials, layer }`, with `layer` a `Layer.mock`. `layerIdentityTest` takes layers, as chat's does.
- **`user/__tests__/testing/`** has an entry `/testing` that exports `ada`. Identity's fixture builds `adaClaims` from it, and identity's two test files import `ada`.
- **`register-user.use-case.test.ts`** replaces the Store's test. Its recorder answers the credential's fields. New beside it: `user.util.test.ts` and `user-reader.test.ts`.
- **`user.repository.e2e.ts`** moves to `user/__e2e__/infra/data/`, with one `describe` each for `insert`, `insertCredential` and `getOne`. The first case makes one write.
- **The bad-hash case moves** to `kernel/data/__e2e__/user/user.table.e2e.ts`, with its pair "accepts a hash over every lower-case hex digit".
  - In that pair the user's insert now stands under `const db`, then a blank line, then the credential's insert (`case-reads-whole`). Only this ends the roadmap's L12 item.
  - The unique-key and foreign-key cases stay, as they show `insertCredential` dying.
- **`apps/api`**: `ApiServiceMocks` gains `recognitions`.
- **Wording**: "signs in" becomes "recognised by" in the four new docs, `identity.model.ts` and `apps/api/__tests__/testing/api.test-layer.ts`. The glossary says "there is nothing to sign in to".

#### Docs and instructions

Commit 1's lines are in `user-identity-commit1-docs-v3.diff`. Commit 2's are in `user-identity-commit2-docs-v3.diff`. Row 11's globs are in commit 2's code diff, because they cannot wait. Line numbers are those of L4's v2 text. `application/CLAUDE.md` goes from 114 lines to 106.

**`application/CLAUDE.md`**

| Lines | Commit | New text |
|---|---|---|
| `:16-20` | 1 | "- `user` holds `domain/`, `data/` (entities and repositories) and `services/facade/` (what the root `index.ts` exports), its service a `.service`; a file added to it follows its layout, and a queue of any module sits in its `infra/queues/`." (the rest as in L4) |
| `:25-26` | 1 | "- Inside user's layout, `domain/` and `data/` import none of its other folders; `services/` import `domain/` and `data/`." |
| `:55-56` | 1 | "`Authenticator`, it recognises a caller by a credential (`authenticate`) and makes a new credential (`generateSecret`);" |
| `:7` | 2 | "- A module `application/<type>/<module>/` holds, each folder where it has such a unit," (the list as today) |
| `:16-20` | 2 | "- `__tests__/` mirrors a module, its support entry `/testing`. Only an entry is an `index.ts`, and every module's root one imports no workspace and no `@effect/*` package." |
| `:21` | 2 | "- Inside a module, `domain/` imports none of its other folders;" (the rest as today) |
| `:25-26` | 2 | goes |
| `:27` | 2 | "- Only a module's `infra/data/` imports `drizzle-orm`; …" |
| `:60-61` | 2 | "role: a setting, a package's or kernel part's `.client`, a script's `<topic>.service.ts`." |
| `:70-71` | 2 | "user's `User` with its credential, written by `RegisterUserUseCase`; usage appends each row alone." |
| `:81` | 2 | "- A repository codes rows only through `SchemaRowCodec`" |
| `:99-100` | 2 | "- A module's repository answers the model through `SchemaRowCodec`; its where is typed over the model's fields, a condition on a child row under its relation's name." |
| `:101-103` | 2 | goes, `Keyed` with it |
| `:112` | 2 | "a repository's `record<Model>Writes(…)`" |

- **Need nothing here:** today's `:31` and the bullet on `Where.encode`. L4 already made both true of every module.

**`kernel/CLAUDE.md`** (commit 2)
- `:26`: "`data/<topic>/<model>.table.ts`". I reworded it. The revised glossary says a table's record has no entity, so `<entity>` would name something that no longer exists. The files are named for their models (`chat`, `run`, `llm-price`, `user`).
- `:27`: "repository sits in the module that writes it. drizzle-kit reads only `kernel/data/*/*.table.ts`."
- `architecture.md:481` keeps `<entity>`: that section defines the word itself.

**`docs/knowledge/`**

| File | Commit | What changes |
|---|---|---|
| `architecture.md` | 1 | the older cut names `user` alone |
| | 2 | the older cut goes; the import table; the edge `identity` → `user`; the aggregates' table; the repository, table and entity rows; `Keyed` leaves the list of `packages/db`; `:334` reads "a where of model values, as Drizzle's filter object" |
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
  - It needs one line in `command-runs-in-its-use-case`, which keeps your sentence true inside a module. It lands in commit 2, or waits with the other lines on a no to L4's question 3:
    > Where a use case calls another module's command, it calls that module's use case; inside one module a use case calls no other use case.
- **(b) The registration is a service**, for example `user/services/user-registrar.ts`.
  - Cost: a new role in the closed list (`Registrar`, `register`).
  - The transaction would open in that service, as `UserStore` does today. `write-opens-no-transaction` allows that. `command-runs-in-its-use-case` gives the transaction and the order of the writes to a use case, so it needs an exception.
  - Rows 4, 6 and 8 and their tests change name and folder.
  - Five docs lines would name the service instead (numbers on the full stack): `application/CLAUDE.md:66`, `docs/knowledge/architecture.md:167` and `:229`, `docs/knowledge/database.md:174` and `:318`. The list of roles gains `Registrar`, and the rule line above is not written.
- **(c) Other forms fail a rule.** Identity's use case opening the transaction itself would teach it that a registration is two writes. One statement over both tables is refused by `write-opens-no-transaction`.

Under both (a) and (b) the transaction stays inside `user`, so that does not decide it. I recommend (a) because it follows the strict rule's text and needs one line, where (b) needs a role and an exception. Do we take (a)?

*The line against its neighbours, for the main session.* By reading, it can go in as written:
- **The bullet above it** ("A command whose writes span two modules is outside this rule") still keeps out a use case that writes its own records too. `recognise` writes none of identity's.
- **`sync-call-or-event`:** the line starts from a call already made, so it does not say when to call and when to send an event.
- **`cross-module-flow-is-one-use-case`:** it permits "a module's own use case included"; the line names the unit where the call is a command. A plain act stays outside, as `command-runs-in-its-use-case` already says.
- `records.md` ends at 76 lines.

**2. `[Q:ai]` Is `UserSecretBytes` folded into the authenticator's file?**

I recommend yes: it is one line with one caller and holds no rule (`step-used-once-stays-in-its-flow`). `minimal-inside-each-unit` asks that a fold be put to you. If no, the file stays as it is. Fold it?

**3. `[Q:ai]` Does `recognise` become `RecogniseUserUseCase`, and does the `Authenticator` line gain the verb `generateSecret`?**

The line would read "it recognises a caller by a credential (`authenticate`) and makes a new credential (`generateSecret`)". L4's question 3 covers when lines change, not this change of the closed list. I recommend yes: `command-runs-in-its-use-case` is strict, and L4 reads the price refresh the same way. If no:
- `recognise` stays on the authenticator, and that rule needs an exception for it.
- **Row 7:** `generateSecret` goes; the move and the fold stay.
- **Row 8** goes.
- **Row 9:** the two new exports go; the message stays.
- **Row 10:** the app's part goes; `"./user/testing"` stays.
- **Docs:** the `Authenticator` line (`application/CLAUDE.md:55-56`) keeps L4's words, and the glossary's Identity entry keeps `recognise` on the authenticator.
- Question 1 then asks whether a service, the authenticator, may call `RegisterUserUseCase`, and (b) becomes the nearer fit.

Do we do it so?

#### Waiting for the owner's answer on the tests' audit

The audit (`research/test-levels/plan.md`, section 5) names two cases for L6. Neither is in the diffs. I ran both as throwaways in commit 2's tree.

1. **A registration Postgres refuses leaves no user**
   - **File:** `application/generic/user/__e2e__/use-cases/register-user.use-case.e2e.ts`, new, in commit 2.
   - **Case:** `RegisterUserUseCase › register › of a credential another user holds stores no second user`. The table's own key refuses the second credential, so the case alters no schema.
   - **Run:** it passes, and fails when `transaction.run` is removed.
   - **Replaces:** nothing in L6. Later, the audit's row T3 removes `apps/e2e/api/identity.e2e.ts:24` in its favour.
   - **Needs also:** the audit's question 1. `backend-behaviour-proven-on-the-backend` does not let a backend test enter at a use case today.
2. **A read that dies registers nobody**
   - **File:** `application/generic/identity/__tests__/use-cases/recognise-user.use-case.test.ts`, in commit 1, over `UserStore` there and `UserReader` from commit 2.
   - **Case:** `RecogniseUserUseCase › recognise › of a read that dies registers no one and dies with its defect`.
   - **Run:** it passes. It alone fails when the catch in `authenticate`, or the one in `recognise`, is widened to every cause.
   - **Replaces:** nothing.

#### For `Later`, for the main session to write

- `UserSecret` (`application/generic/identity/domain/identity/identity.model.ts`) has no brand, where `invariant-lives-in-the-schema` asks one of a value a use case takes (`RecogniseUserUseCase.recognise`); with part 148's text of a message. Its two ends: a brand between `generateSecret` and the hash, the presented text under a plain type of its own; or an Applicability detail for a credential as presented, on the owner's word.
- For L5: `CredentialColumns` (`kernel/data/user/user.table.ts:35`) is read only by its table's e2e after L6, as `ChatColumns` (`kernel/data/chat/chat.table.ts:46`) is today; settled once for both.
- For L5: "signed in" stays in `apps/api/__tests__/chat/chat.handler.test.ts:37` and in the fixture's name `signedIn`, where the glossary says "recognised".

**For L5's Notes, one line:** L6's commit 2 ends the fourth text of kernel-5, the doc of `Where` (`kernel/data/data-where.ts:72`), and with it two texts kernel-5 never named (`packages/schema/schema-row-codec.ts:92`, `docs/knowledge/architecture.md:334`); its three docs in `kernel/data/chat/{chat,message,run}.table.ts` and the question on `ChatColumns` stay with L5's unit 3.

#### Commits, in order

1. **`identity` in chat's layout:** rows 7 to 10 over today's `UserStore`, `user`'s `/testing` entry with `ada`, `hashOf`, their tests and docs lines.
   - Its message names the probe of the new entry (`check-change-seen-failing`). The probe is a file in `apps/api/__tests__/identity/` that imports both specifiers. The import of `@app-template/application/user/testing` resolves, the one behind it is refused, and the check is clean again once the probe is removed:
     ```
     $ "$(bunx effect-tsgo get-exe-path)" -b
     apps/api/__tests__/identity/probe.test.ts(2,32): error TS2307: Cannot find module '@app-template/application/user/testing/user.test-fixture' or its corresponding type declarations.
     ```
2. **`user` in chat's layout:** rows 1 to 6 and 11 to 13, identity's calls re-pointed, the table's e2e, their docs lines. On your yes to question 1, the rule's line goes here too.

#### Visible check

```
make review-rules BASE=main
bun --bun vitest run --project unit application/generic apps/api
make test-e2e
make check
git grep -nE "UserStore|UserEntity|Keyed|FilterOf|services/facade" -- application apps kernel packages   # nothing
# commit 1: an import of @app-template/application/user/testing/user.test-fixture from apps/api, refused with TS2307, then removed
```

In my copy, with all the diffs applied, the `git grep` prints nothing.

#### What is added, and what is lost without it

- `UserSecretHash`: any string, a raw secret included, compiles as a hash.
- `UserReader`: `identity` reaches the repository's raw writes.
- `RegisterUserUseCase`: no unit holds the transaction.
- `RecogniseUserUseCase`: a command's order sits in a role service.
- `generateSecret`: the hash is defined twice.
- The error's message: a log line names no cause.
- `"./user/testing"`: the same user is built in two fixtures.
- `hashOf`: two test files repeat the same hashing steps.

No timeout, retry, cap or option is added.

#### Size

| | Files | Added | Removed |
|---|---|---|---|
| Source, with `application/package.json`, rows 12 and 13 | 25 | 275 | 244 |
| Tests | 18 | 486 | 354 |
| Docs and instructions, with row 11, without question 1's line | 10 | 98 | 148 |

From `git diff --shortstat` in my copy, with `-M50` for the first two rows. This is one step.

#### Bugs a test or a user could see today

This step ends only the last one.

- `apps/api/identity/identity.handler.ts:30`: a form on another site can post to `POST /identity` and replace a visitor's user. On the roadmap (security-hardening).
- The same route creates users without limit. On the roadmap (identity-cost).
- A client that aborts after the commit and before `Set-Cookie` leaves a user nobody holds. Read, not run.
- **Ended:** `insertCredential` takes any string as a hash, and only Postgres refuses it. No caller does it today.

### What I ran

Each commit ran as a tree of its own, with its docs lines, on `HEAD` (`dfeab64565`) with L4's two v2 diffs.

| Tree | Type check, lint, format | Unit tests | `migration-check`, `api-client-check` | E2e on my own Postgres 18 |
|---|---|---|---|---|
| Commit 1 | clean | 87 files, 540 passed | pass | 8 passed |
| Commit 2 | clean | 89 files, 544 passed | pass | 11 passed, two of them throwaways |
| Commit 2 with question 1's line | clean | 89 files, 544 passed | not run | not run |

- **The two throwaways** are the audit's first case and a round trip of `recognise` over the real layers.
- **Docs lint** on each tree reports only paths under `docs/tickets/`, which the copies do not hold.
- The Postgres container is removed.

### Unverified

- `make test-e2e`, `make check` as a whole and `apps/e2e`: they need a stage.
- The rule line of question 1, as an instruction to an agent: no replay was run.
- The audit's second case in commit 1's form, over `UserStore`.
- Whether a dashboard reads the old span name `IdentityAuthenticator.recognise`.

## 2. The code

All in `/private/tmp/claude-501/s/081770698815/scratchpad/`. A restart can clear it, so copy the diffs to `research/l6/`. The stack applies in this order, on L4's `usage-shape-v2.diff` and then `usage-instructions-v2.diff`:

| Order | Diff | Holds | Commit |
|---|---|---|---|
| 1 | `user-identity-commit1-v3.diff` | rows 7 to 10, tests, `hashOf` | 1 |
| 2 | `user-identity-commit1-docs-v3.diff` | commit 1's lines of `application/CLAUDE.md`, `architecture.md`, `glossary.md`, `roadmap.md` | 1 |
| 3 | `user-identity-commit2-v3.diff` | rows 1 to 6 and 11 to 13, tests | 2 |
| 4 | `user-identity-commit2-docs-v3.diff` | commit 2's lines of both `CLAUDE.md` files and `docs/knowledge/` | 2 |
| 5 | `user-identity-rule-v3.diff` | question 1's line, only on a yes | 2 |

- `git apply --check` passed for all five in that order in a clean copy, and the result equals the tree I tested.
- The first also passes directly on the tree's `HEAD`.
- Diffs 3 to 5 are now steps on top of the earlier ones; v2's `user-identity-v2.diff` held rows 1 to 10 from the base.
- I changed nothing in the tree. My copy, one commit per diff: `/private/tmp/claude-501/s/081770698815/scratchpad/user-identity-v3-on-l4`.

## 3. The 19 findings of the first review

| Finding | End |
|---|---|
| R1 a use case calls a use case | to the owner, question 1; Decision 2, row 8 `first of its kind` |
| R2 `UserSecret` keeps no schema | left open: Decision 6 and a `Later` line |
| R3 the pairing is not asserted | fixed: `recognise-user.use-case.test.ts`, seen failing on the mispaired code |
| R4 instruction lines and the No-go | fixed: Decision 8, "Docs and instructions", now one docs diff per commit |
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

## 4. The twelve decisions of this pass

| # | Decision | End |
|---|---|---|
| 1 | R2 with D2: commit 3 goes | done: row 12, the `Keyed` line and the rule line are in commit 2; a no to L4's question 3 is in Decision 8 |
| 2 | R3: the probe of the new entry | done: run, quoted in commit 1 and named in the visible check |
| 3 | R4: the blank line | done: `user.table.e2e.ts`; the L12 item ends with it |
| 4 | R5 with D1: one helper | done: `hashOf`, in commit 1, branded in commit 2; the mispaired code still fails one case in both |
| 5 | R6: the `Authenticator` line | done: docs table, question 3, commit 1's docs diff |
| 6 | R7: `record<Model>Writes(…)` | done, in commit 2; `kernel/CLAUDE.md:26` reworded to `<model>` as well |
| 7 | D3: three texts naming a caller | done: row 13 and `architecture.md:334`; the line for L5's Notes is under "For `Later`" |
| 8 | D4: commit 1's lines as a diff | done: `user-identity-commit1-docs-v3.diff`; commit 1 was built and linted with it |
| 9 | D5: the cost of a no in docs lines | done: questions 1 (b) and 3 |
| 10 | R1: the rule's line | done: your wording, checked against its three neighbours; it can go in as written, and it stays the owner's question |
| 11 | The audit's two cases | not added: listed under their own heading, both run as throwaways |
| 12 | Nothing declined | nothing declined |

## 5. What L4's change will move in my lines

- **Will stop applying:** the hunk of the Aggregates line, `application/CLAUDE.md:70-71`. My commit 2 text then becomes: "user's `User` with its credential, written by `RegisterUserUseCase`; usage appends each `LlmUsage` alone, and its price refresh's writes sit in its use case."
- **The same hunk's context** holds the settings line, which loses the clause on `ConfigToggle`.
- **May move by where L4 commits them:** `:16-20` and `:25-26`. If L4 leaves an interim text in its commit 1 and the final one in its commit 5, my commit 1 still builds on the final one, as L6 follows all of L4.
- **No effect on me:** `LlmModelPrice` going. None of my lines name it.

The scratchpad already holds `usage-shape-v3.diff` and `usage-instructions-v3.diff`, written at 22:51. I tried the stack on them, knowing they may not be final. Four of my five diffs apply; the fourth fails on the Aggregates hunk alone. I ran no checks on that tree.
