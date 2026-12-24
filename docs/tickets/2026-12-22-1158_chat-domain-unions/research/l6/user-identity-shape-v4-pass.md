# L6's Shape: the one diff rebuilt on L4's third revision

What L6's `shaper` (`opus high`) returned on 2026-12-24 (257,733 tokens, 5 tool calls for
this pass) when L4's third revision broke one hunk of its docs diff of commit 2. It changes
[user-identity-shape-v3.md](user-identity-shape-v3.md) only as its sections 2 and 3 say;
`user-identity-commit2-docs-v4.diff`, kept beside this file, replaces
`user-identity-commit2-docs-v3.diff`. Where the report names a path in the session's
scratchpad, the file name alone is written here. Kept as returned.

---

The one broken diff is rebuilt, and the whole stack applies and passes on L4's v3 diffs. Your other four v3 diffs stand unchanged.

## 1. The diffs

**New:** `user-identity-commit2-docs-v4.diff` replaces `user-identity-commit2-docs-v3.diff`. Only the Aggregates hunk differs: its new text is the one you gave, and its removed line and context are L4's v3.

**Order on `HEAD` (`5be6fd71f6`):**
1. `usage-shape-v3.diff`
2. `usage-instructions-v3.diff`
3. `user-identity-commit1-v3.diff`
4. `user-identity-commit1-docs-v3.diff`
5. `user-identity-commit2-v3.diff`
6. `user-identity-commit2-docs-v4.diff`
7. `user-identity-rule-v3.diff`, only on a yes to question 1

## 2. `application/CLAUDE.md`, the whole table

Line numbers are those of L4's v3 text. The file goes from 113 lines to 106.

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
| `:70-71` | 2 | "user's `User` with its credential, written by `RegisterUserUseCase`; usage appends each `LlmUsage` alone, and its price refresh's writes sit in its use case." |
| `:80` | 2 | "- A repository codes rows only through `SchemaRowCodec`" |
| `:98-99` | 2 | "- A module's repository answers the model through `SchemaRowCodec`; its where is typed over the model's fields, a condition on a child row under its relation's name." |
| `:100-102` | 2 | goes, `Keyed` with it |
| `:111` | 2 | "a repository's `record<Model>Writes(…)`" |

The other line numbers I checked still hold: `kernel/CLAUDE.md:26-27`, and on the full stack `application/CLAUDE.md:66`, `architecture.md:167`, `:229`, `:334` and `:481`, `database.md:174` and `:318`.

## 3. Other sentences of the Shape to change

- **Already there, Atomicity:**
  - Old: "So no case enters at a use case here, unlike L4."
  - New: "So no case enters at a use case here, unlike L4. Option (a) of L4's question 1 would permit one here, and would not require it."
- **Waiting for the owner's answer, case 1, "Needs also":**
  - Old: "the audit's question 1. `backend-behaviour-proven-on-the-backend` does not let a backend test enter at a use case today."
  - New: "a yes to option (a) of L4's question 1, whose text lets a backend test enter at the use case for writes that commit as one. Under its option (b) or (c) the case stays refused, as `POST /identity` reaches this flow."
- **Docs and instructions, opening:**
  - Old: "Commit 2's are in `user-identity-commit2-docs-v3.diff`"; "those of L4's v2 text"; "from 114 lines to 106"
  - New: "Commit 2's are in `user-identity-commit2-docs-v4.diff`"; "those of L4's v3 text"; "from 113 lines to 106"
- **Size, docs row:**
  - Old: 98 added
  - New: 99 added (10 files and 148 removed stay)
- **What I ran and section 2:**
  - Old: base `dfeab64565` with L4's v2 diffs
  - New: base `5be6fd71f6` with L4's v3 diffs. The e2e runs stay those made on L4's v2.
- **Section 5:**
  - Old: what L4's change will move
  - New: "Done: the Aggregates hunk was the only one; `user-identity-commit2-docs-v4.diff` holds it."

## 4. What I ran, on L4's v3 diffs

| Tree | Type check, lint, format | `make doc-lint` | Unit tests |
|---|---|---|---|
| Final tree, with the rule line | clean | exit 0 | 89 files, 544 passed |
| Commit 1 alone | clean | exit 0 | 87 files, 540 passed |

- **Apply check:** `git apply --check` passed for all five of mine in order in a second clean copy, and its tree equals the tested one.
- **`make doc-lint`** also exits 0 on commit 2 without the rule line, and on the final tree with L4's two `CLAUDE.md` files put back (a no to L4's question 3).
- **The search for old names** in the visible check still prints nothing.
- I changed nothing in the tree, started no container, and removed nothing in this pass.

## 5. Unverified

- **The e2e on L4's v3 code.** No code diff of mine changed, so I did not run it. The last runs were on L4's v2: 8 passed for commit 1, 11 for commit 2.
- `migration-check` and `api-client-check` on L4's v3; both passed on v2.
- `make test-e2e`, `make check` as a whole and `apps/e2e`: they need a stage.
- The stack with a different answer to L4's questions 1 to 3, except the `make doc-lint` run above.
- The rule line of question 1, as an instruction to an agent: no replay was run.
