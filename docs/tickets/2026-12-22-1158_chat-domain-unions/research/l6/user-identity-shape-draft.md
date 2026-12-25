# The draft Shape of L6 (`user` with `identity`), as its `shaper` returned it

The report of the `shaper` (`opus high`, 142,027 tokens, about 10 minutes) on 2026-12-23, drawn
on `refactor/chat-domain-unions-L4` while L4's draft was under review, kept whole and unedited
so that no session has to hold it. It is a draft: no review has read it and the owner has not
settled it. The code it speaks of is kept beside this file: `user-identity-draft.diff` (rows 1
to 10, on `9467f2c1dd`), `user-identity-commit1.diff` (its first commit alone) and
`user-identity-leftovers.diff` (rows 11 and 12, on top of L4's draft and this one). The paths
under the scratchpad it names are cleared by a restart.

---

The draft below is written and checked. The code compiles and passes the unit tests on today's tree and on top of L4's draft.

### Shape

#### Already there

- **One step, not two.** `identity`'s only use of `user` is `UserStore` (`application/generic/identity/services/facade/identity-authenticator.service.ts`), which this step removes. The two modules cannot change apart.
- **Stays as is, by folder:**
  - `user/domain/`: `User`, `UserId`, `UserNotFoundError`, and the path and present names of the entry `@app-template/application/user/domain`. Chat, `usage` and the apps import `UserId` from it, so L4's import does not change. The entry only gains two names.
  - `identity/domain/`: `IdentityClaims`, the type `UserSecret`, `randomBytesPerSecret`.
  - `kernel/data/user/user.table.ts`: no column, check or migration changes.
  - `apps/rest-api/identity/`, `apps/api/identity/identity-middleware.layer.ts` and `apps/e2e/api/identity.e2e.ts`: untouched.
  - `apps/e2e/api/identity.e2e.ts:24` already proves through the public API that a refused credential stores no user. No new `__e2e__/use-cases/` case is needed here, unlike L4's draft.
- **Rule globs.** The `infra/data`, `services` and `use-cases` globs already cover the new paths. Only a dead glob goes (row 11).

#### Decisions

1. **`POST /identity` is a command, so it gets a use case** (`command-runs-in-its-use-case`, strict; its writes stay in `user`).
   - `recognise` leaves `IdentityAuthenticator` for `RecogniseUserUseCase`.
   - Cost: the handler, `api.layer.ts` and the api's test layer name a second unit. The `Authenticator` role line changes. The span `IdentityAuthenticator.recognise` becomes `RecogniseUserUseCase.recognise`. See Q1.
2. **The user and its credential are stored by a use case, not by the repository** (`write-opens-no-transaction`, `command-runs-in-its-use-case`).
   - `RegisterUserUseCase` replaces `UserStore.create`. Both inserts stay in one transaction.
3. **The credential row gets no model and no repository of its own.**
   - `one-repository-per-record` gives a credential stored with its user to the parent's repository, so `insertCredential` stays there.
4. **Data-model row: `UserSecretHash`, a branded string checked as 64 lower-case hex digits** (`invariant-lives-in-the-schema`, strict).
   - Today the format is checked in Postgres alone, and any string compiles as a hash. A raw secret passed as one no longer compiles.
   - The stored text and the table are unchanged. The pattern now stands in two places, as `one-source-per-fact` asks for a model and its table.
5. **`UserSecret` keeps no schema.**
   - A malformed cookie answers a new user today. A check would change nothing a user sees, or would change the route.
   - This closes the item at `docs/knowledge/roadmap.md:748`.
6. **`IdentityUnknownError` gets a `message`** (`error-carries-what-its-readers-read`, form).
   - The wire is unchanged. Run: the error encodes to `{"_tag":"IdentityUnknownError"}`. The message carries no secret.
7. **Never-deferred cases:** I found no new security hole, loss of stored data or irreversible contract. Two known roadmap items stay where they are (see "Bugs a test or a user could see").

`first of its kind`: none.

#### Rows

"L4" says whether the row needs L4's draft landed first.

| # | Unit | Change | Neighbour | L4 |
|---|---|---|---|---|
| 1 | `user/domain/user/user.util.ts` | + `UserSecretHash` | `application/core/chat/domain/chat/chat.model.ts:18` | no |
| 2 | `user/domain/user/user.model.ts`, `domain/index.ts` | + `UserCredential`; both new names exported | the same file's `User` | no |
| 3 | `user/infra/data/user.repository.ts` | moved from `data/`; takes and answers the model; `user.entity.ts` goes | `application/core/chat/infra/data/chat.repository.ts:72`, `:79` | no |
| 4 | `user/use-cases/register-user.use-case.ts` | new; replaces `UserStore.create` | `application/core/chat/use-cases/ask-message.use-case.ts:58` | no |
| 5 | `user/services/user-reader.ts` | new; replaces `UserStore.getOne` | `application/core/chat/services/chat-context-reader.ts` | no |
| 6 | `user/index.ts` | exports `UserReader`, `RegisterUserUseCase` | `application/core/chat/index.ts` | no |
| 7 | `identity/services/identity-authenticator.ts` | moved from `services/facade/`; + `generateSecret`; `recognise` leaves; `user-secret-bytes.ts` folded in | `application/core/chat/services/run-limiter.ts:18` | no |
| 8 | `identity/use-cases/recognise-user.use-case.ts` | new | `ask-message.use-case.ts` | no |
| 9 | `identity/domain/identity/identity.model.ts`, `domain/index.ts`, `index.ts` | message; `UserSecret` type and the use case exported | row 2; row 6 | no |
| 10 | `apps/api/api.layer.ts`, `apps/api/identity/identity.handler.ts` | provide and call the use case | `api.layer.ts:40` | no |
| 11 | glob `application/*/*/data/**` in `.claude/rules/data/{models,repositories,tables}.md` and `.claude/rules/tests/backend.md` | removed: it then matches no file, and `make doc-lint` refuses such a filter (run) | the glob beside it | **yes** |
| 12 | `Keyed` (`packages/db/db-filter.ts:17`, `index.ts`), `FilterOf` (`kernel/data/relations.ts:35`) | removed: this step takes their last user | none, dead code | **`Keyed` only** |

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
insert: () => Effect.Effect<User>
insertCredential: (fields: UserCredentialFields) => Effect.Effect<void>
getOne: (where: UserWhere) => Effect.Effect<User, UserNotFoundError>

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
recognise: (secret: UserSecret) =>
  Effect.Effect<{ readonly claims: IdentityClaims; readonly secret: UserSecret }>
```

Library constructs, read at the pin:
- `Schema.isPattern`: `repos/effect/packages/effect/src/Schema.ts:6947`
- `digestHex`: `repos/effect/packages/effect/src/crypto/Digest.ts:143`
- `randomBytes`: `repos/effect/packages/effect/src/crypto/SecureRandom.ts:61`

#### Tests

- **`user`**
  - New: `__tests__/domain/user/user.util.test.ts`, `__tests__/services/user-reader.test.ts`, `__tests__/testing/user.test-fixture.ts`.
  - The Store's test becomes `__tests__/use-cases/register-user.use-case.test.ts`.
  - The e2e moves to `__e2e__/infra/data/`. The minted id and time are now proven there.
  - The case of a bad hash writes by its own statement, because the repository no longer takes such a hash.
  - Dropped: finding a user by `id`, which only tests used.
- **`identity`**
  - The one test file splits into the authenticator's and the use case's, with a shared fixture. Doubles are `Layer.mock` with a recorder.
- **`apps/api`**
  - `ApiServiceMocks` gains `recognitions`.

#### Docs and instructions

Each line changes in the commit that makes it false.

| Line | Today | After L4's draft | After this step |
|---|---|---|---|
| `application/CLAUDE.md:7`, `:22`, `:26-28` | chat's layout beside the older one | older one is `user`, `identity` | one layout; `:26-28` go |
| `application/CLAUDE.md:16-18` | "`user` and `usage` hold … `data/`" | names `user`, and `identity` | goes, but the sentence on a queue's folder |
| `application/CLAUDE.md:29` | "`data/` or `infra/data/`" | same | "`infra/data/`" |
| `application/CLAUDE.md:58-59` | `Authenticator` … "the verb of a credential's first use" | same | "(`authenticate`), and makes a new one (`generateSecret`)" |
| `application/CLAUDE.md:62-63`, `:83`, `:104-107` | "user's and usage's" Stores, entities | "user's" | go |
| `application/CLAUDE.md:73` | `UserStore.create` | same | `RegisterUserUseCase` |
| `kernel/CLAUDE.md:27` | "in user and usage, its entity" | "in user" | goes |
| `docs/knowledge/architecture.md:22`, `:32-33`, `:90`, `:92`, `:240`, `:332-333`, `:491` | the older cut | `user`, `identity` | go |
| `docs/knowledge/architecture.md:169`, `:231`, `:335` | `UserStore`; `Keyed` | same | `UserReader` and `RegisterUserUseCase`; `Keyed` goes |
| `docs/knowledge/database.md:48-49` | the hash "has the check alone" | same | the model checks it too |
| `docs/knowledge/database.md:90-95`, `:134-141`, `:173-181`, `:231-253` | entities, Stores, `Keyed`, `FilterOf` | "user's" | the models' form alone |
| `docs/knowledge/glossary.md:30-41` | `recognise` is the authenticator's | same | the use case's |
| `docs/knowledge/glossary.md` Store, Entity, Facade, Repository | "in user and usage" | "in user" | Store, Entity and Facade go, with the links and _Avoid_ words that point at them; Repository loses the clause |
| `docs/knowledge/roadmap.md:748`, `:832-834`, `:1146` | open | same | end |

#### Examples

- **A browser is recognised**, seam `recognise-user.use-case.test.ts`
  - Given a secret a user holds, when it is recognised, then the answer is that user's claims and the same secret, and nothing is registered.
  - Given a secret no user holds, when it is recognised, then one user is registered, and the answer has a new secret, not the one sent.
- **A user is never stored without its credential**, seams `register-user.use-case.test.ts` and `apps/e2e/api/identity.e2e.ts:24`
  - Given a credential, when a user is registered, then the user is written first and the credential second, under that user's id.
  - Given a database that refuses the credential, when `POST /identity` runs, then no user row is left.
- **Only the hash is stored**, seams `identity-authenticator.test.ts` and `user.util.test.ts`
  - Given a generated secret, when it is decoded, then it has 32 bytes, and its credential holds only its hex SHA-256.
  - Given 64 upper-case hex digits, when read as a `UserSecretHash`, then it is refused.

#### Assumed

- [N:ai] Assumed: **what `user` publishes for the read.** Options: (a) `UserReader`; (b) `UserRepository` itself, one file fewer. Pick (a): (b) would let another module insert a user with no credential. It only forwards, which `unit-keeps-one-purpose` allows for a published surface. L4's draft has no such unit.
- [N:ai] Assumed: **who makes a new secret.** Options: (a) `generateSecret` on the authenticator; (b) a new hashing service. Pick (a): the hash stays defined once and private. (b) needs a new role in the closed list.
- [N:ai] Assumed: **`insert()` takes nothing and `insertCredential` answers nothing.** Every field of a user is minted at the insert, and no model declares the credential row. This departs from `write-names-its-rows` (form) for the credential alone.
- [N:ai] Assumed: **the use case's name.** `RecogniseUserUseCase`, as the glossary says identity "recognises a user by their user secret". The alternative was `RecogniseIdentityUseCase`.

#### Questions

- **[Q:ai] Q1.** Does `recognise` become `RecogniseUserUseCase`, with the `Authenticator` line of `application/CLAUDE.md` changed? I recommend yes: it follows the strict rule, and it is the reading L4's draft gives the price refresh. If no, `recognise` stays on the authenticator, row 8 goes, and `command-runs-in-its-use-case` needs an Applicability line for it.
- **[Q:ai] Q2.** Is `UserSecretBytes` folded into the authenticator's file? I recommend yes: it is one line with one caller and holds no rule (`step-used-once-stays-in-its-flow`). `minimal-inside-each-unit` asks that a fold be put to you. If no, the file stays as it is.

#### Commits

1. **`identity` in chat's layout:** rows 7–10 over today's `UserStore`, their tests and docs lines. Its code was run alone and is green.
2. **`user` in chat's layout:** rows 1–6 and 11, and identity's calls re-pointed. Row 11 belongs here, because `make doc-lint` fails once `user/data/` is gone.
3. **What no longer has a user:** row 12 and its docs lines.

#### Visible check

- `make review-rules BASE=main`, read over the two modules' files
- `bun --bun vitest run --project unit application/generic apps/api`
- `make test-e2e`
- `make check`
- `git grep -nE "UserStore|UserEntity|Keyed|FilterOf|services/facade" -- application/generic apps kernel packages` prints nothing

#### What is added, and what is lost without it

- `UserSecretHash`: without it any string, a raw secret included, compiles as a hash.
- `UserReader`: without it `identity` reaches the repository's raw writes.
- `RegisterUserUseCase`: without it nothing outside the repository holds the transaction.
- `RecogniseUserUseCase`: without it a command's order sits in a role service.
- `generateSecret`: without it the hash is defined twice.
- The message on `IdentityUnknownError`: without it a log line names no cause.

#### Size

| | Files | Lines |
|---|---|---|
| Source | 19 | +260 −214 |
| Tests | 15 | +461 −352 |
| Leftovers (rows 11, 12) | 7 | +3 −26 |

The figures come from `git diff --shortstat -M50` on the drafts. I estimate about 100 more changed lines of docs, which are not drafted. This is one step.

#### Bugs a test or a user could see

None comes from a departure from a rule. These exist today, and this step does not change them:

- `apps/api/identity/identity.handler.ts:30`: a form on another site can post to `POST /identity` and replace a visitor's user. It is already on the roadmap (security-hardening, 33).
- The same route creates users without limit (roadmap, identity-cost, 35).
- `identity-authenticator.service.ts`, `register`: a client that aborts after the commit and before `Set-Cookie` leaves a user nobody holds. I read this and did not run it.
- `application/generic/user/data/user.repository.ts:18`: `insertCredential` takes any string as a hash, and only Postgres refuses it. Decision 4 ends this. No caller does it today.

#### Draft code

- Copy: `/private/tmp/claude-501/s/081770698815/scratchpad/user-identity-draft` (rows 1–10).
- Its diff applies to `9467f2c1dd`: `cat /private/tmp/claude-501/s/081770698815/scratchpad/user-identity-draft.diff`
- Commit 1 alone: `/private/tmp/claude-501/s/081770698815/scratchpad/user-identity-commit1.diff`
- Rows 11–12, on top of L4's draft and this one: `/private/tmp/claude-501/s/081770698815/scratchpad/user-identity-leftovers.diff`

What was run:

| Tree | Type check, lint | Unit tests |
|---|---|---|
| This draft on `HEAD` | clean | 555 passed |
| Commit 1 alone | clean | 551 passed |
| L4's draft, this one and rows 11–12 | clean | 546 passed |

- **Postgres 18, in a container of my own, since removed:** 10 cases passed. They are the repository's seven, the table's one, and two throwaway cases of `recognise` over the real layers. With `transaction.run` taken out, the throwaway atomicity case failed, so it does test the transaction.
- **API contract:** `openapi.test.ts` passed in the unit run and `make api-client-check` printed no difference, so the contract is unchanged.

### Unverified

- `make test-e2e`, `make check` and `apps/e2e/api/identity.e2e.ts` were not run on the draft: they need a stage. The two throwaway cases stand in for the api's.
- The docs edits are listed, not written. I did not check that `application/CLAUDE.md` stays within 120 lines, though the edits mostly remove lines.
- The "After L4's draft" column is read from that draft's list of files. Its docs text does not exist yet.
- Commits 2 and 3 were checked only as end states: commit 2 on `HEAD` without row 11, commit 3 on top of L4's draft.
- If L6 lands before L4, row 11 and `Keyed` must wait, because `usage` still uses both.
- I did not check whether any dashboard or alarm reads the span name `IdentityAuthenticator.recognise`.
