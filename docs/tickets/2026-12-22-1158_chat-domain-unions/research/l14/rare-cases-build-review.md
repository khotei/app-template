# The build review of L14

Intent (`reviewer`, `opus medium`), two Rules and two Hunt reviewers by folder (`opus high`), then a
second reader (`opus high`) on every finding: six agents, 1,230,130 tokens, over the eleven commits
`L14.8` to `L14.18` (`git diff d9c71f2f40 3e3349db4e`). Each finding as it came, with the second
reader's verdict.

**10 findings from 5 of 5 reviewers; second reader: 7 confirmed (0 for the owner, 3 big), 3 refuted, 0 unsettled; of a kind never deferred: 0**

## Of a kind never deferred

None.

## For the owner

None.

## Confirmed

- RA4 [rules-app] doc docs/knowledge/database.md:313 — Minor, partly older than the range: 'The
  guards above decide every race inside Postgres' is not true of two price refreshes at once, which
  have no guard since L14.8, so both succeed and the later write stands; the bullet that described
  that guard is gone and nothing replaces it. It was already loose for two writers of one chat (the
  owner's part 430). — claimed — second reader: confirmed, small: The sentence overclaims, as it
  already did on the trunk: two price refreshes at once, or two whole writes of one chat, are
  decided by no guard and the later write stands. Smallest fix, on line 313: `The guards above hold
  their rules inside Postgres, with no lock in the process, ...`. — fix: Narrow it to the rules the
  guards hold, for example 'The guards above hold their rules inside Postgres', and say that an
  update with no guard lets the later write stand.

- RB1 [rules-rest] test removed-case-leaves-its-claim-proven (strict)
  packages/config/writer/config-writer.ts:106 — L14.15 removed the only case showing that a write
  that FAILS (a refused chmod or rename) removes its temporary file, which holds the secrets. The
  Shape and the message of 626f56f57f name `makes its file at mode 0600, leaving none when
  interrupted before the rename` as the holder, but that case holds the interrupt alone. The loss is
  not among the claims the Shape lists as held by no case, and the message still states that a write
  that fails removes the file. — shown — second reader: confirmed, big: The code still removes the
  temporary file after a failed chmod or rename, but no case holds that any more, and neither the
  Shape nor the message says so. Smallest fix: one case on the real file system, with a non-empty
  folder at the target `app.env`, asserting that the write fails and `readDirectory(folder)` is
  `['app.env']`. In my copy it is green on the source and red on the mutant, which left
  `app.env.-15gkdkwhalt.tmp`. Leaving the claim with no case instead would need the owner's word. —
  fix: Add one case on the real file system: the target `app.env` is a non-empty folder, so the
  rename is refused; `write(...).pipe(Effect.flip)`, then `readDirectory(folder)` is `['app.env']`
  (run: green on the source, red on the mutant). Or, on the owner's word, say in the next commit's
  message that this claim too stays with no case.

- RB2 [rules-rest] test assertion-sees-what-it-claims (strict)
  packages/config/__tests__/writer/config-writer.test.ts:231 — The new case `fails with the write's
  own error where the folder is absent` compares only `_tag` and `method` of the library's error and
  drops the path its predecessor compared, a part the code decides (`<target>.<x>.tmp`). A temporary
  file under another name passes every case, while `.gitignore:24` (`.env.*.tmp`), which L14.15's
  message relies on for a leftover file, matches only that name. — shown — second reader: confirmed,
  big: The replacement case no longer sees the path the writer chose, so a temporary file under a
  name Git does not ignore passes every case. The proposed one line is not enough: `tsc -b packages`
  refuses it with TS2339, `pathOrDescriptor` does not exist on `BadArgument`. Smallest fix: restore
  both dropped lines, `assert.instanceOf(error.reason, PlatformError.SystemError)` and the
  `pathOrDescriptor` assertion, with the `PlatformError` import. The path assertion turned the
  mutant red in my copy. — fix: Put back the one line:
  `assert.isTrue(String(error.reason.pathOrDescriptor).startsWith(`${folder}/absent/app.env.`))`.

- RB3 [rules-rest] doc comment-says-why (form) packages/schema/schema-model.ts:43 — The doc `The
  minted keys at run time; a default of the insert alone, which no model has, would be one.` reads
  false: every id and time has its default on the insert alone, and the doc of `MintedKeys` at lines
  14-16 uses nearly those words for a key that is generated. What is meant is a field only the
  insert variant holds. — n/a — second reader: confirmed, small: Read literally, the comment denies
  what every id and time has; it means a field only the insert variant holds. Smallest fix: `The
  minted keys at run time; a field the insert alone holds with a default, which no model has, would
  be one too.`, wrapped to the line limit. — fix: `/** The minted keys at run time; a field the
  insert alone holds with a default, which no model has, would be one too. */`, wrapped to the line
  limit.

- HA1 [hunt-app] test removed-case-leaves-its-claim-proven (strict)
  application/core/chat/infra/data/run.repository.ts:47 — The docs of RunRepository.update,
  ChatRepository.update (chat.repository.ts:48) and LlmPriceRepository.update
  (llm-price.repository.ts:28) still say a list is written one statement a record 'in its order',
  but the cases that proved it went with L14.8 and L14.17. Writing the list last to first while
  answering it in the given order leaves every unit and Postgres case green at 3e3349db4e; at
  d9c71f2f40 the same change turned one case red in each of the three repositories. The remaining
  cases (run.repository.e2e.ts:367, chat.repository.e2e.ts:309, the price list's) compare only the
  order of the answer. The Shape's table says the plain list cases hold 'the half-written list', and
  L14.17's message counts only two claims with no case. No production harm today: no call passes a
  list to the chat's or the Run's update, and the price refresh runs its list in a transaction over
  distinct rows. — shown — second reader: confirmed, small: No case holds the order in which a list
  is written; the remaining cases hold only that each record is written and the order of the answer.
  Nothing is harmed today: no production call passes a list to the chat's or the Run's update, and
  the refresh writes its list in one transaction. Smallest fix: cut `, in its order` from the three
  docs, and title the chat's and the Run's list cases as the price's is, `writes each ... and
  returns them in its order`. — fix: Cut 'in its order' from the write sentence of the three docs
  and title the chat's and the Run's list cases by what they compare ('writes each and returns them
  in its order'), or name it in the next message as one more claim with no case on parts 448 and
  451. No new case is needed.

- HB1 [hunt-rest] test packages/config/__tests__/writer/config-writer.test.ts:171 — The cleanup of
  the settings writer's temporary file after a write that FAILS (chmod or rename refused) is held by
  no case any more, and neither the Shape's table nor L14.15's message names it: both say the
  cleanup is held by the mode's case, which stages an interrupt only. With `Effect.onError` changed
  to `Effect.onInterrupt` in config-writer.ts:106 all 205 unit cases of scripts and packages stay
  green, while a failed rename leaves a full settings copy beside the target. At d9c71f2f40 the same
  break turned `warns of a temporary file it could not remove, failing with its own error` red. The
  trunk had no case for it either. — shown — second reader: confirmed, big: The cleanup after a
  failed chmod or rename works but is held by no case; the case named as its holder stages an
  interrupt only. The fix is RB1's: one real-file-system case with a non-empty folder at the target,
  asserting that the write fails and the folder lists `app.env` alone. — fix: Add one case beside
  it: a folder at the target path, so the rename fails; assert the write fails and the folder lists
  `app.env` alone. Or state the claim as held by none, as the step does for the others.

- HB2 [hunt-rest] doc packages/schema/schema-model.ts:43 — The comment `a default of the insert
  alone, which no model has, would be one` is false: a default on the insert alone is what every
  minted key has (`createdAt`, `id`), and the doc of `MintedKeys` at lines 14-15 says so. What no
  model has is a defaulted field that the insert alone holds, which the plan check's D8 worded
  correctly. — shown — second reader: confirmed, small: The comment should name a field the insert
  alone holds, not a default of the insert alone. Smallest fix: `The minted keys at run time; a
  field the insert alone holds with a default, which no model has, would be one too.`, wrapped to
  the line limit. — fix: Write: `The minted keys at run time; a field the insert alone holds with a
  default, which no model has, would be one too.`

## Refuted

- RA1: `readInputPrices` now serves one case, but the build did not write it and no usage-module
  neighbour reads the table inside the case, so no form finding stands. Inlining it would be an
  optional tidy-up.

- RA2: `readIds` now serves one case, but only one neighbour of its module disagrees with it, so the
  form clause raises no finding. Inlining it would be an optional tidy-up.

- RA3: Both sentences describe a kind of proof with an 'or', and both stay true with only rollback
  cases left. No edit is needed.

## Not judged

- intent not judged: No file of the range was left out. Not rerun: the e2e and Postgres cases, `make
  check`, and the "Seen red" lines of every commit but L14.9; I checked those only against the diff,
  the case titles and the counts.

- rules-app not judged: the range's files under `packages/`, `scripts/` and `runtime/` and any other
  file outside `application/`, `kernel/`, `apps/`, `docs/knowledge/` and the two rule files, as they
  are not RA's part; whether each commit is green on its own, as no gate was run.

- rules-rest not judged: none of the files under scripts/ and packages/ nor the eleven messages;
  within them, the messages' e2e counts and their "seen red" on Postgres were not run again (the
  stage is not mine), and pull-requests.md and agents.md have nothing in the range to judge.

- hunt-app not judged: the range's files under packages/, scripts/, docs/ and .claude/ (outside this
  pass's part); the system cases of apps/e2e and file.repository.e2e.ts, which need the stage or
  floci and were only read or searched.

- hunt-rest not judged: a completed removal on real git, with a link left dangling or with no link
  (deletion refused by the safety check); GNU Make 4's `GNUMAKEFLAGS` (not installed);
  `packages/aws/queue/__e2e__/queue-poll.e2e.ts` (needs the stage; unchanged by the range)
