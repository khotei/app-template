# Code the lab built for unlikely cases: by the written record

Asked by the owner in part 443 of `request.md`: one `researcher` (`opus high`, 111,614 tokens) read the
lab's commit messages, `lab.md` and the reviews, and ran nothing. The audit of the code against the
trunk is `audit-against-trunk.md` beside this file. As it came.

**Answer.** The record shows few. Of the 157 commits in the range that touch code, about seven added handling for a very unlikely case, and all of it is still in the tree. Most of the weight is tests, and two rounds hold most of the lines: `L7.17` (worktree removal) and `L4.162` (price-refresh guard). Most of the chat's race handling (status guards, uninterruptible sends, the abandoned Run, the "rival" test cases) was already in the trunk.

**How to read this**
- Every statement is `read` (a commit message, a review or the code lines) unless marked `unverified`. I ran nothing.
- "Shown" means the project's own record says it was run.
- Line counts come from blame at `d4a3133a01`. Those marked "about" are my own split between rare and ordinary parts.
- The code at the tree's HEAD (`bc761c25f4`) is identical to `d4a3133a01`.
- Paths are under ``.

## 1. Remove-candidates, ranked by lines × unlikeliness

| # | Round, asked by | Case (what must coincide) | Without it | Still there |
|---|---|---|---|---|
| 1 | `L7.17` `ff51496afa`, REVIEW: findings HW1, HW3, D3, HW5 | **Freak.** See the parts below | "a removal could report another tree's branch … or act on another tree than the one confirmed" (shown, scratch repositories) | `scripts/worktree/worktree.service.ts:143-170`, `:275-283`, `:288-299`; tests `scripts/__tests__/worktree/remove-worktree.command.test.ts:272`, `:303`, `:479`, `:502`, `:543`, `:569`, `:712`. Whole round: 52 source, 322 test lines in that file |
| 2 | `L4.162` `15fb83128c`, guard part only; owner's parts 287, 331, 333 | **Rare.** Two people run `make llm-prices` by hand at the same moment | "Two price refreshes at once wrote over each other" (shown on Postgres) | `application/supporting/usage/use-cases/refresh-llm-price.use-case.ts:34-39`, `:53-59`; `application/supporting/usage/infra/data/llm-price.repository.ts:15-18` and the `where?` parameters; race cases in `application/supporting/usage/__e2e__/use-cases/refresh-llm-price.use-case.e2e.ts:99-166` and `application/supporting/usage/__e2e__/infra/data/llm-price.repository.e2e.ts:151-203`. About 30 source, 160 test |
| 3 | `L8.4` `ec757e431d`, agent's plan; tests extended by `L8.10` | **Rare.** Ctrl-C within the milliseconds of writing `.env` or `app.env`, or the cleanup itself failing | "Interrupted 600 times, today's writer left 150 temporary files, every one empty" (`lab.md:3596`) | `packages/config/writer/config-writer.ts:103-104`, `:108-112`. 7 source, 71 test |
| 4 | `L11.5` `d69d956ba4`, REVIEW: the "Made twice" part only | **Freak.** During one ask's limits check, a rival call of the same chat stores a Run and that Run also fails | "the worker skipped the older queued Run … each later ask and retry of the chat died" (the symptom by reading) | `application/core/chat/use-cases/ask-message.use-case.ts:76-92`; `application/core/chat/use-cases/retry-message.use-case.ts:52-64`. About 22 source, 50 test |
| 5 | `L8.12` `669ffbc397`, REVIEW HD1; later touched by `L8.15`, `L8.16` | **Fault at one point.** SQS fails exactly the call that hides a batch's failed messages | One `Warn`, and the whole batch returns within 30 s. "No deployed stage changes: there the workers are Lambdas" | `packages/aws/queue/queue-poll.ts:155`, doc `:96-98`; the `unhidable` case at `packages/aws/queue/__tests__/queue-poll.test.ts:350`. 1 code line, about 10 doc, 40 test |
| 6 | `L7.11` `0d20eedeb7`; owner's yes in part 274 | **Rare.** Someone changes a tree while the y/n prompt to delete it waits | The tree "had its stage destroyed, and git alone then met the change": git refuses, only a local stage is lost | The first check in `remove`, `worktree.service.ts:286`; test `:383`. About 10 source, 25 test |
| 7 | `L6.5` `e3b67266bc`, one test | **Freak.** Two registrations at once with the same random secret | The unique index still refuses the second | `application/generic/user/__e2e__/use-cases/register-user.use-case.e2e.ts:43-57`, tests only |
| 8 | `L7.13` `c7ac1e0e3b`, one test | **Freak.** A file takes the link's name while git renames the branch | The link creation fails loudly | About 20 test lines and one call, `worktree.service.ts:238`. The reordering itself is ordinary: keep |

**Parts of `L7.17`:**
- **HW1:** a worktree folder was deleted by hand, and a link to another tree then took its name. It is a regression of `L7.8`, which stays.
- **HW3:** the folder becomes a link while the prompt waits. The second reader wrote "the case is very rare".
- **D3:** the links cannot be read after the removal. The review rated it "Speculative" and its trigger "contrived".
- **HW5:** a test alone, for a link that is moved while the prompt waits.
- **Keep from this round:** `GNUMAKEFLAGS: ''` at `:312`, one variable that belongs with `L7.12`.

**Three things to know before removing:**
- **`L4.162`:**
  - The loss is silent, so by the letter it could be a keep. But it is the "two writers undo each other" case of parts 425 and 430, and both writers copy the same public page. A wrong price survives only if the page also changed between the two reads (my reasoning, `unverified`).
  - He approved this guard in part 333, before part 430, so removing it reverses that yes.
  - The guard also adds a failure of its own: a price row written by hand with `now()` "is no longer healed: each refresh that changes its price dies".
  - Two first-time inserts of one model stay refused by the unique index.
- **`L11.5`:**
  - Remove it only if `L11.9` (section 3) stays. Since `L11.9` the worker picks the active Run, so the blocked chat no longer follows.
  - What remains is the case he already sent to the roadmap in parts 438–440.
  - The chat's refusal must still come before the limits' check.
- **`L8.12`:** the cost of a repeat is a title "paid twice" or, if the user retries in those seconds, a lost reply. Both happen only in local and e2e runs.

## 2. Keep

| Round | Why |
|---|---|
| `L7.8` `b6b637919a` | A nested worktree listed in another letter case: "reset the outer tree and deleted both, with exit 0". Rare but silent loss of work; his yes in part 399. 14 source, 30 test |
| `L7.9` `212316bf2e` | A locked or unlisted tree lost its stage first: an ordinary mistake |
| `L7.10` `61170c16a5` | A git setting hid untracked files, which were deleted with exit 0 |
| `L7.12` `63619926f5` | `STAGE=` on make's line reset another stage |
| `L7.14`, `L7.16` | A wrong stage or a missing `app.env`: ordinary mistakes |
| `L8.5` `241c3cd502` | A failed send names its queue: ordinary fault, better message |
| `L2.65`, `L2.32` | A refused send fails the Run, else it stays queued; the trunk had this |
| `L2.67` `70cc2af9ba`, `L2.74` `5c369f9c66` | A client's abort is ordinary. `L2.74`'s freak case (SQS reports a failure yet delivers) carries over a trunk test, `chat-messager.service.test.ts:345` |
| `L2.46`'s skip of a deleted chat, `L2.83`, `L3.2`, `L3.17`, `L4.160` | Ordinary cases or operator settings |
| `L2.55` `d3c5426a43` | A negative token count from the provider: his own request (part 148); one schema name |

## 3. Unsure: the owner's call

| Round | For removing | For keeping |
|---|---|---|
| `L11.9` `3ccdac0731`, REVIEW F1; maintained by `L11.15`, and by `L11.16`, which is not in this tree | A failed Run must be dated later than a queued one, by a rival retry or a clock ahead. "The window is real but narrow" | "the Run stayed queued, and each later ask or retry in that chat died" (shown on Postgres), and "The effect is permanent". It restores the trunk's read by active status, which `L2.46` dropped. **I lean keep.** `application/core/chat/infra/data/message.repository.ts:65-78`, `kernel/data/data-entity-order.ts:7-11` |
| `L7.17`, findings D1, D2, HW4: the second check after the reset | Someone must add work to a tree during the seconds it is being deleted | Without it that work is deleted silently, exit 0 (shown). One source line, `worktree.service.ts:316`, and tests `:408`, `:432` |
| `L10.13` `fb25c4da56`, part 274 answer 16 | Only a text of 10,001–20,000 emoji meets it, and the result is a loud 400 | The api and its own client disagreed; 2 source and 18 test lines. **I lean keep** |

## 4. Rounds that removed handling the trunk had

| Round | What went |
|---|---|
| `L11.4` `b045bb4956` (parts 381, 383) | The partial chat update that kept a rival's column. It also added a typed answer for a missed update |
| `L11.13` `28a586c24a` (OWNER, parts 408, 430–432) | That typed answer: it "now dies"; "no guard is built (part 430)" |
| `L2.56` `f00801b32d`, `L2.57` `40e2781cbd` (parts 143, 156) | The chat's read and check inside the transaction; the unique index holds two at once |
| `L3.11` `555b35fc80` (part 212) | The retry's transaction around one insert |
| `L7.5` `3fc8adf8d2` (part 285) | The floci image guard: 79 source and 144 test lines deleted |
| `L8.7` `be17caebb8` | A typed `ConfigError` nobody could reach, now a defect |
| `L2.27` `9f73d60f51` | The summary's second read of the chat |
| `L2.46` `3c81071fb9` | The read by active status, by accident; `L11.9` restored it |

## Options

- **A. Remove all of section 1.** By my estimate this drops roughly 120–150 source lines and 600 or more test lines. The cost is the outcomes in the "Without it" column.
- **B. Remove rows 1, 2 and 4 only.** This takes most of the lines and leaves the one-line fixes alone.
- **C. Remove nothing, and hold new work to the standard.** The cost is that the two large rounds stay to be maintained.

## Not read, or unverified

- `lab.md`: read in parts (the `L4`, `L7` and `L8` Shapes and most of `Later`), not whole.
- `request.md`: only the parts cited here and their neighbours.
- `L7`'s build review: its findings list only. The build reviews of `L4`, `L6`, `L8`, `L10` and `L11` were not opened; their finding ids come from commit messages and `lab.md`.
- The messages of the 321 commits that touch no code, and the full diff of each code commit.
- Whether any removal leaves the gates green: `unverified`.
