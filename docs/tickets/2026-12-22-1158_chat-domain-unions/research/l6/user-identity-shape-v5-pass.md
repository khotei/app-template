# L6's Shape: the audit's two cases

What L6's `shaper` (`opus high`) returned on 2026-12-24 (286,920 tokens, 5 tool calls for
this pass) after the owner took the tests audit's two cases for this step (`request.md`,
part 274, answer 8). It changes the Shape under `## L6` of `lab.md` only as its section 2
says. Three diffs are kept beside this file: `user-identity-commit1-v4.diff` and
`user-identity-commit2-v4.diff` replace their v3; `user-identity-atomicity-v4.diff` is new
and applies only on a yes to option (a) of L4's question 1. Where the report names a path
in the session's scratchpad, the file name alone is written here. Kept as returned.

---

Both audit cases are in, and each fails on broken code. The first (atomicity) is a diff of its own; the second (a read that dies) is in both commits' code diffs. The whole stack applies and passes.

## 1. The diffs

| New diff | Holds | Replaces |
|---|---|---|
| `user-identity-commit1-v4.diff` | commit 1's code, with the read-that-dies case over `UserStore` | `user-identity-commit1-v3.diff` |
| `user-identity-commit2-v4.diff` | commit 2's code, with that case over `UserReader` | `user-identity-commit2-v3.diff` |
| `user-identity-atomicity-v4.diff` | one new file, the registration's atomicity case | — |

**Order of the whole stack:**
1. `usage-shape-v3.diff`
2. `usage-instructions-v3.diff`
3. `user-identity-commit1-v4.diff`
4. `user-identity-commit1-docs-v3.diff`
5. `user-identity-commit2-v4.diff`
6. `user-identity-atomicity-v4.diff`, only on a yes to option (a) of L4's question 1
7. `user-identity-commit2-docs-v4.diff`, unchanged
8. `user-identity-rule-v3.diff`, unchanged, only on a yes to L6's question 1

**On L4's v4:** the scratchpad already holds `usage-shape-v4.diff` and `usage-instructions-v4.diff` (08:24), which may not be final. My stack applies on them in the same order. The result differs from the tree I tested only in usage's two test files you named. I ran no checks on it.

## 2. The Shape's sections that change

### Tests, the first bullet's numbers and two new bullets

- **`recognise-user.use-case.test.ts`**: in the sub-bullet on two `generateSecret()` calls, the numbers become "(commit 1: 1 of 46; commit 2: 1 of 50)".
- **New: the same file, `of a read that dies registers no one and dies with its defect`.**
  - The read's double dies with a constant of the file. The case checks that `recognise` dies with that same defect.
  - It has no recorder. The registration is left out of the doubles, so a call to it dies with another defect and the case fails. The stored-user case beside it shows "registering none" the same way.
  - Without it, a wider catch gives a known browser a new user and a new cookie when the database is down.
- **New, on a yes to option (a) of L4's question 1: `user/__e2e__/use-cases/register-user.use-case.e2e.ts`**, the case `of a credential another user holds stores no second user`.
  - It runs the real use case and repository on Postgres. The table's own key refuses the second credential, so the case alters no schema.

### "Waiting for the owner's answer on the tests' audit" becomes "The tests audit's two cases"

> The owner took both (part 274).
>
> 1. **A registration Postgres refuses leaves no user**
>    - **File:** `application/generic/user/__e2e__/use-cases/register-user.use-case.e2e.ts`, new, in commit 2.
>    - **Diff:** `user-identity-atomicity-v4.diff`, applied only on a yes to option (a) of L4's question 1. Under its option (b) or (c) the case stays refused, as `POST /identity` reaches this flow, and `apps/e2e/api/identity.e2e.ts:24` stays the only proof.
>    - **Replaces:** nothing here. Later, the audit's row T3 removes `apps/e2e/api/identity.e2e.ts:24` in its favour.
> 2. **A read that dies registers nobody**
>    - **File:** `application/generic/identity/__tests__/use-cases/recognise-user.use-case.test.ts`, in commit 1 over `UserStore` and in commit 2 over `UserReader`.
>    - **Replaces:** nothing.

### Already there, Atomicity (this sentence changes too)

- **Old:** "So no case enters at a use case here, unlike L4. Option (a) of L4's question 1 would permit one here, and would not require it."
- **New:** "On a yes to option (a) of L4's question 1, a second case enters at `RegisterUserUseCase`; without it, none does."

### Size

| | Files | Added | Removed |
|---|---|---|---|
| Source, with `application/package.json`, rows 12 and 13 | 25 | 275 | 244 |
| Tests, without the atomicity case | 18 | 506 | 354 |
| The atomicity case | 1 | 27 | 0 |
| Docs and instructions, with row 11, without question 1's line | 10 | 99 | 148 |

### Commits, in order

1. **`identity` in chat's layout:** rows 7 to 10 over today's `UserStore`, `user`'s `/testing` entry with `ada`, `hashOf`, their tests **with the read that dies**, and docs lines. (The probe of the new entry stays as written.)
2. **`user` in chat's layout:** rows 1 to 6 and 11 to 13, identity's calls re-pointed, the table's e2e, their docs lines. On your yes to question 1, the rule's line goes here too. **On your yes to option (a) of L4's question 1, so does the registration's atomicity case.**

## 3. What I ran, on `HEAD` (`7b5f08ede6`) with L4's two v3 diffs

| Tree | Type check, lint, format | `make doc-lint` | Unit tests |
|---|---|---|---|
| Commit 1 | clean | exit 0 | 87 files, 541 passed |
| Commit 2, without the atomicity case and the rule line | clean | exit 0 | 89 files, 545 passed |
| Everything | clean | exit 0 | 89 files, 545 passed |

**The read-that-dies case, on broken code.** The type check passes each time, and this case alone fails:

| Catch widened to every cause | Commit 1 | Commit 2 |
|---|---|---|
| in `authenticate` | red (1 of 46) | red (1 of 50) |
| in `recognise` | red (1 of 46) | red (1 of 50) |

- In each run the failure reads "expected UnimplementedError … to equal Error: the database is down", so the code had gone on to register a user.
- **The mispaired secret** still fails its one case in both commits.
- **E2e on a Postgres 18 container of my own**, removed after: 10 passed on commit 2, including the atomicity case. With `transaction.run` removed, that case alone fails, with two users stored where one is expected.
- **Apply check:** `git apply --check` passed for all six of mine in order in a clean copy, whose tree equals the tested one.
- I changed nothing in the tree `/Users/v/lab/app-template`.

## 4. Unverified

- The checks on L4's v4 diffs: only the apply was run.
- The e2e of commit 1 on L4's v3 code: this pass changed no e2e file of it. Its last run was on L4's v2, 8 passed.
- `migration-check` and `api-client-check` since L4's v2.
- `make test-e2e`, `make check` as a whole and `apps/e2e`: they need a stage.
- The rule line of question 1, as an instruction to an agent: no replay was run.

**For L4:** `docs/knowledge/tooling.md:105` places the rollbacks of a use case's transaction in `apps/e2e/api/`, "each a request to the api". L4's own atomicity case, which enters at the use case, makes that line incomplete, and mine would too. Neither step's docs diff changes it, so I left it for you to place.
