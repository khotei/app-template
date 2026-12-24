# How persistence tools keep a concurrent write from being lost

The whole result of the workflow `lost-update-in-persistence-patterns`, ordered by the owner in
part 373 of `request.md` and kept at `L4.137`. Nine agents: five `researcher`s at `opus high`, one
family of sources each; two `reviewer`s at `opus medium` that reopened the cited sources; a
`researcher` at `opus high` that mapped what stood onto the chat (the map); a `reviewer` at `opus
high` that tried to refute the map (the second reader). 1,667,951 tokens, 180 tool calls, 14.6
minutes. Every statement below is an agent's, not rerun by the main session; the second reader's
corrections stand over the map where the two differ. Paths are relative to the repository root.

## The map: answer

By default, none of the 13 tools read protects you when two writers change the same column or both move a status: the UPDATE finds the row by its key alone, and the last write wins silently.
For two writers of different columns, the common default is good: Rails, Laravel, SQLAlchemy, Entity Framework Core, Doctrine, Ecto and MikroORM remember the row as they loaded it and send only the columns that changed.
Django's plain save(), Hibernate, and Effect's own SqlModel repository over a plain model write every column, so there a stale copy puts the other writer's column back.
Prisma and Drizzle track nothing: they write exactly the columns you pass.
On request, seven tools (Rails, Hibernate, SQLAlchemy, Entity Framework Core, Doctrine, Ecto, MikroORM) check a version: the row carries a number, the UPDATE says "only if the number is still the one I read", and the loser gets an error.
A version says that something changed, not who should win, so it cannot by itself hold your rule that the user's rename always beats the automatic title.
Every tool also lets you send an UPDATE with your own condition and see whether a row matched: "set the status to started where the id is 1 and the status is queued".
PostgreSQL makes that safe at its default isolation level: the second writer waits for the first, tests its condition again on the new row, and changes nothing if it no longer holds.
The condition is tested at the moment of writing, so the seconds spent waiting for the language model do not matter.
This is form A, your code today: name the columns, state the condition, and treat zero rows as a lost race.
Your own Postgres probes agree: with form A no field was lost, the user's title stayed in every order, and one of two simultaneous starts won.
Form B is what the change-tracking tools do, with the kept copy passed by hand; it is sound too, but the title job must still add "only while untitled".
Form C is a version check with a clock in place of a counter; a counter would close its millisecond gap, but it would still refuse the user's rename whenever the automatic title landed first.
Form D is the row lock most of these tools offer; it works only if taken after the model call, inside a transaction, and your rules forbid it.
Your idea of selecting the row inside the update and writing the differences is what TypeORM's save() does; run with a stale full copy, it put the other writer's column back.

## The map: techniques

Case 1 = different columns (cut context and title). Case 2 = same column, the user must win. Case 3 = one status move. "Detects" = the loser is told, but the rule about who wins is still yours to write.

| technique | tools that have it | on by default | case 1 | case 2 | case 3 | cost |
|---|---|---|---|---|---|---|
| Write the whole row, found by its key | Django `save()`, Hibernate, Effect SqlModel over plain fields | yes, in these three | **loses the other column** | last write wins | both moves succeed | none visible; the loss is silent |
| Remember the row as loaded, write only changed columns | Rails, Laravel, SQLAlchemy, EF Core, Doctrine, Ecto, MikroORM; Hibernate with `@DynamicUpdate` | yes in the first seven | yes, while the loaded object itself is edited | no | no | the loaded copy is kept; setting a value equal to the one read writes nothing (stated for Rails, Laravel, Ecto) |
| Caller names the columns | Prisma, Drizzle, Django `update_fields`, TypeORM `update()` | yes in Prisma and Drizzle | yes, if only its own columns are passed | no | no | the caller's care: a full stale row is accepted too |
| Re-read the row at save, write what differs | TypeORM `save()` | yes in TypeORM | **no for a full stale object** (seen in a run); yes for a partial one | no | no | an extra read |
| UPDATE with the caller's condition; zero rows means lost | all 13 (in Effect, as hand-written SQL) | no | yes | yes, if the rule can be a condition on that row | yes | the caller must look at the result; zero rows does not say why |
| Version number checked in the UPDATE | Rails, Hibernate/JPA, SQLAlchemy, EF Core, Doctrine, Ecto, MikroORM; by hand in Prisma, Django, Laravel, Drizzle, Effect | no; the column or field must be declared | nothing lost, but the harmless second write is refused | detects | yes | a column, a re-read and a retry that applies the rule again |
| Version checked on a read only | TypeORM `@VersionColumn` | no | no | detects at most | no, not alone | a gap stays between check and write; a stale full `save()` moved the counter back in a run |
| Old value of a chosen or changed column in the condition | Hibernate `OptimisticLockType.DIRTY`, EF Core concurrency token, MikroORM `concurrencyCheck` | no | yes with DIRTY; EF Core if neither column is a token; poor fit in MikroORM | detects; it would also refuse the user | yes, on the status | no column; old values must be kept |
| Row lock, `SELECT ... FOR UPDATE` | Rails, Django, Laravel, Hibernate/JPA, SQLAlchemy, Doctrine, Ecto, Prisma 8, TypeORM, MikroORM, Drizzle's core select | no | yes, in one transaction, if every whole-row writer locks | yes, if the rule is checked after the lock | yes, same condition | an extra read, others wait; cannot cover the model call |
| Stricter isolation with a retry | PostgreSQL; set through Prisma, Drizzle, Effect | no | only if the read is in the same transaction | same, and the retry applies the rule | same | the whole transaction is run again |
| New value computed in the UPDATE | Django `F()`, SQLAlchemy, Rails `increment!`, Laravel, TypeORM `increment`, MikroORM `raw()`, Prisma, Drizzle | no | not its purpose | yes for counters, or for a rule written in SQL | not alone | the row always matches, so the count does not say who won |
| Conditional request, `ETag` with `If-Match` | HTTP (RFC 9110) | no | refuses harmless edits | detects | yes | a tag per resource, client code, a re-read after 412 |
| Command that names the intent | CQRS texts (Young, Dahan, Azure) | a design choice | removes much of the cause | tells the server who is asking; the rule is still written | names the move, needs a guard | one operation per intent |

## The map: the four forms on the table

### (A) update(set, where): the caller names the columns and the condition; a list is update([{ set, where }])

- **Known as:** The conditional UPDATE, also called compare-and-set. The same call is Rails `where(...).update_all`, Django `filter(...).update(...)`, Laravel `where(...)->update([...])`, Ecto `update_all`, EF Core `Where(...).ExecuteUpdate`, SQLAlchemy `update().where()`, Hibernate and Doctrine update queries, Prisma 8 `updateAndCount`, TypeORM `update(criteria, partial)`, MikroORM `nativeUpdate`, Drizzle `update().set().where().returning()`. In the tools it is the explicit call you reach for, not what a plain save does. The guard on a Run's status is also what EF Core and MikroORM do when the status column is marked as a concurrency token.
- **Holds for:** All three cases, and across the model call. Case 1: the rename sends the title only and the reply sends the context only (user-chat-controller.ts:114-115, reply-to-message.use-case.ts:132-135). Case 2: the title job writes only where the title is still empty (title-chat.use-case.ts:61-63), while the rename carries no such condition, so it wins in both orders. Case 3: every Run write names the status it read (reply-to-message.use-case.ts:77-90 and 143). Seen on Postgres: draw-base.txt, cases C1 to C5, P1, P2, R1, R3 and R4. The form also protects the reply as a whole: the context, the message and the Run's end share one transaction, so a lost Run guard should take back the context too (by reading, reply-to-message.use-case.ts:120-144).
- **Weak at:** The caller must remember the condition. A Run's where requires a status by its type, but a chat's title condition is optional (chat.repository.ts:29), so a title job that forgets it compiles; the unit test at title-chat.use-case.test.ts:49-54 checks it. A lost race is a defect here, where the tools return 0 or raise an error the caller can catch; the title job then runs again from the queue and calls the model once more (by reading). The list form is one statement per record: outside a transaction the records before the failed one stay written, and two lists in opposite orders can deadlock (draw-list.txt).

### (B) update({ from, to }): the model as read and the next model; the repository writes what differs

- **Known as:** Change tracking with partial updates (dirty checking), with the kept copy passed by hand. Rails, Laravel, SQLAlchemy, EF Core, Doctrine, Ecto and MikroORM do it by default; Hibernate with @DynamicUpdate. An Ecto changeset is the nearest shape: the row as read plus a separate map of changes. Taking the status condition from `from` is what a concurrency token does in EF Core and MikroORM.
- **Holds for:** Cases 1 and 3 with no condition written by the caller. Case 2 only when the title job adds `where: { title: Option.none() }`, because a rename and an automatic title are the same change to the repository. Built and probed on Postgres: the same results as A, except one (below).
- **Weak at:** A rename to the very title that was read counts as no change, so a rival rename in between stays. Rails, Laravel and Ecto behave the same way. The caller must hold the whole model as read. Two chats swapped in `from` and `to` still compile, and in the probe a swap wiped the stored title (refute-extra-u4.txt, line F).

### (C) update(model) guarded by updatedAt as read

- **Known as:** Optimistic locking with a timestamp as the version. Hibernate/JPA and Doctrine accept a timestamp or datetime version field. Doctrine's and MikroORM's docs prefer a number, because two timestamps can be equal.
- **Holds for:** In the probes, two starts of one Run, two simultaneous titles, and completing a Run that had already failed. One second apart it lost nothing, but it refused the later write.
- **Weak at:** Seen in draw-u3.txt. Within one millisecond the automatic title overwrote the user's rename, and a cut context wiped the title. One second apart, the user's rename was refused after an automatic title. A row whose updated_at holds microseconds could not be updated at all, with no rival present. An integer version would fix the first and the third, not the second: refusing the later write is what a version is for. Here it would also refuse a finished reply because the user renamed the chat meanwhile, unless a retry is written.

### (D) a read that locks the row in the caller's transaction, then update(model)

- **Known as:** Pessimistic locking. Rails `with_lock`, Django `select_for_update`, Laravel `lockForUpdate` and `refreshForUpdate`, JPA `PESSIMISTIC_WRITE`, SQLAlchemy `with_for_update`, Doctrine, Ecto `lock`, Prisma 8 `forUpdate`, TypeORM `setLock`, MikroORM `LockMode`, Drizzle's core select `.for('update')`. It is on by default in none of them.
- **Holds for:** By the docs, all three cases, if the lock is taken after the model call, the fresh row is checked again, and every writer that saves a whole model takes the same lock. Not built or run here.
- **Weak at:** The lock ends with its transaction, so it cannot cover the model call. One whole-row writer that forgets the lock brings the loss back. The rule `concurrent-rule-is-a-guard-in-the-write` forbids it by name. The chat's getOne is a relational query (chat.repository.ts:73), and Drizzle's relational query has no lock option, so it would need a second kind of read. The rename and the title job open no transaction today and would need one.

## The map: techniques no form uses

- INTEGER VERSION COLUMN (Rails lock_version, JPA @Version, Ecto optimistic_lock). Each write adds 1 and checks the number it read. Here, as a sketch: a column `version: integer().notNull().default(0)`, then `.set({ ...row, version: sql`${chats.version} + 1` }).where(and(eq(chats.id, id), eq(chats.version, read.version)))`. Cost: a migration, a field in both models, and a re-read with a retry that applies the rule again. Not worth it for the three cases. In case 1 it refuses two writes that do not conflict. In case 2 it can refuse the user. In case 3 the status already does the job, because a Run never returns to an earlier status. It would earn its place if a write ever depended on several columns staying as they were read.

- THE DATABASE'S OWN ROW VERSION, PostgreSQL's hidden column xmin (documented by SQLAlchemy and by the PostgreSQL provider for EF Core). It holds the id of the transaction that wrote this version of the row. Here, as a sketch: read `sql<string>`${chats}.xmin::text`` with the chat, and add the same comparison to the where. Cost: no column, but a select and a filter outside the model. The PostgreSQL pages read do not offer it as a lock token, and they warn that the ids are reused over the long term. Not worth it: it has the same false refusals as an integer version.

- STRICTER ISOLATION WITH A RETRY (PostgreSQL REPEATABLE READ or SERIALIZABLE). The database aborts a transaction that tries to change a row someone else changed since the transaction's first query. Here, as a sketch: in DbTransaction.run, `sql.withTransaction(self).pipe(Effect.provideService(SqlClient.BeginTransaction, 'BEGIN ISOLATION LEVEL REPEATABLE READ'), Effect.retry(...))`. Cost: the whole transaction may run several times. Our repositories turn SQL errors into defects (packages/db/db-query.ts:23-32), so a retry on the typed error would not see them without a change. Not worth it: it does not notice a change made before the transaction began, which is exactly our gap during the model call.

- THE RULE INSIDE THE SET, an expression the database computes from the current row (Django F(), SQLAlchemy, Drizzle's sql value). For the title job, as a sketch: `.set({ title: sql`coalesce(${chats.title}, ${proposed})` })`, meaning keep the title if there is one. Cost: the row always matches, so the job cannot tell whether it won, and updatedAt moves even when nothing changed. The value also goes around the shared row codec. Not worth it here: the condition in the where says the same and reports the loss. It is the right tool for a counter that several writers add to.

- THE OLD VALUE OF EACH CHANGED COLUMN IN THE CONDITION (Hibernate OptimisticLockType.DIRTY). Form B could build it alone: `set title = 'Trip' where id = 1 and title is null`, because the title was null when read. The title job would then need no extra condition, and a context cut would not clash with a rename. Cost: the user's rename gets the same check, so it is refused if the automatic title lands between its read and its write. The rename would need an exception or a retry. So form B needs one word from the caller either way: today the title job says 'only while untitled', and with this the rename would say 'whatever is there'. Not worth it for case 2.

- CONDITIONAL REQUEST (HTTP ETag with If-Match). The api would send a tag with each chat, the browser would send it back with the rename, and a stale tag would get 412. Here: a header on GET and PATCH /chats/:chatId, plus client code for the 412. It guards only writes that come through the api, not the workers. Not worth it: it would refuse the user's rename because a worker changed the chat. The PATCH already carries the title alone (apps/rest-api/chat/chat.http.ts:34-39), which is the useful half of the idea. It could matter later, if two people edit one record in open forms.

- A GUARD INSIDE THE DATABASE, a trigger that runs before each update and refuses a forbidden status move. As a sketch: `create trigger ... before update on runs for each row when (old.status in ('completed','failed') and new.status <> old.status) execute function ...`. Gain: it also stops a script or a new code path that forgets the condition. Cost: the life cycle is then written twice, in RunFactory's types and in SQL. Not worth it now, since one repository writes Runs. A related guard is already in place: the partial unique index runs_chat_id_active_index allows one active Run per chat.

- A LEASE OR FENCING TOKEN (Kleppmann): each start gets a rising number or a time limit, and a late holder's writes are refused. It points at a gap none of the forms A to D closes. A second delivery that finds a Run started fails it as abandoned, even while the first worker is still answering (run-factory.ts:59-66). The guard keeps the row correct, but the live reply is lost. docs/knowledge/aws.md accepts this as rare, and the roadmap entry of 2026-11-21 proposes telling the two apart by the Run's age. Cost: a time rule that must stay above the worker's timeout. It is a separate decision from the form of update.

## The map: recommendation

Keep form A: `update(set, where)` for one record and `update([{ set, where }])` for a list. This is a recommendation; the decision is yours.

What supports it:
- It is the only one of the four forms that holds all three cases, was run on Postgres, and breaks no rule on concurrent writes.
- It needs no new column, no lock and no retry.
- It matches `update-writes-only-what-it-changes` and `concurrent-rule-is-a-guard-in-the-write` as they are written.
- The where says the business rule in plain sight: "only while untitled". No tool derives that rule for you.

How the others rank:
- B is a sound second choice. Take it only if you prefer passing models over naming columns, and accept that a rename to the same title writes nothing.
- C should stay rejected, with an integer version too. A version refuses the later writer, and in case 2 the later writer may be the user.
- D would work after the model call, but it gives nothing A lacks here and needs a strict rule changed.

If the list form goes in, two facts belong in the method's doc: a list that must commit whole needs the caller's transaction, and lists that can overlap should be written in one agreed order, or they can deadlock.

What the research does not settle:
- The shape of a list update. The reports did not study lists where each record has its own values and condition, so `[{ set, where }]` rests on your own probes, not on a precedent in the tools.
- Whether a lost race should be a crash or a typed answer. The tools return 0 or raise an error the caller can catch; here it is a defect that returns the message to the queue. The present rule chooses the defect.
- Whether a started Run should be protected from a duplicate delivery. No form of update answers that.
- When to revisit: if one write must depend on several columns staying as read, or if people edit one record in open forms for minutes, a version number becomes the usual answer.

## The map: unverified

- I ran nothing and opened no outside page. Facts about the tools come from the five reports with the second readers' corrections applied; facts about this code come from reading it at commit 77b172d68e.
- The statements about our forms on Postgres rest on the saved probe outputs in docs/tickets/2026-12-22-1158_chat-domain-unions/research/repositories/models-runs/. Those probes ran against the repositories and domain functions, not through the api or the workers.
- Every code sketch under 'not yet considered' is mine. None was compiled or run.
- Form D was never built. Its verdicts come from the documented behaviour of row locks and from reading our code.
- That an integer version would close form C's millisecond and microsecond failures, and would still refuse the user's rename, is reasoning from how a version check works, not a run.
- That a lost Run guard also takes back the context written just before it is read from the shared transaction in reply-to-message.use-case.ts:120-144. The roadmap says no test over Postgres runs a worker's completion losing to a rival.
- That a title job which loses its race calls the model a second time is read from title-chat.use-case.ts and the queue's redelivery; it was not run.
- The guard relies on PostgreSQL's default isolation level, READ COMMITTED. Our transactions set no level, and docs/knowledge/roadmap.md says they open with a plain BEGIN. I did not check the setting on a deployed database.
- For most tools, using a conditional update for a status or a rename is the report's application of a documented call, not a recipe quoted from their docs.
- For EF Core, a row lock was not looked up, so it is left out of the row-lock line. In SQLAlchemy, the row count is documented for the lower-level connection; through the ORM session, RETURNING is the documented way to see who won.
- The books by Fowler and Kleppmann were not opened. Their patterns are known here from catalog pages, lecture notes, a blog post and a reader's notes.
- PostgreSQL re-checks only the row being updated. A condition that reads another table can still decide on old data. None of the conditions in our chat and Run updates does this, by reading.

## The second reader: does the map stand

The recommendation stands: form A holds the three cases, and the code and draw-base.txt show it. Two of its supporting arguments do not stand. A is not the only form that holds all three cases and breaks no concurrency rule: form B does too by the probe report, so A against B is a choice of call style. Form C also refuses the user's rename only when the automatic title commits between the rename's own read and its write, not "whenever the automatic title landed first"; an earlier report of yours had already corrected that sentence. The owner must also hear that today's code is two forms: a chat update names its columns, while a Run update takes the whole next Run plus a condition. That second form was built for chats as well ("way 2"), and the map leaves it out although it lost writes there. Last, the list form `update([{ set, where }])` has never been compiled or run, and it needs new words in two rules, one of them strict. I ran nothing and opened no outside page; tool facts are judged against the reports and verdicts you gave me.

### Each claim of the map

- **holds in part.** Answer: by default none of the 13 tools protects two writers of one column or two status moves; the UPDATE finds the row by its key alone and the last write wins silently.
  - What is true: The outcome holds for all 13. "By its key alone" fits the tools that save an object. In Prisma and Drizzle the caller writes the whole condition, so there is no default key.
  - Shown by: Entries and verdicts for Rails, Django, Laravel, Hibernate, SQLAlchemy, EF Core, Doctrine, Ecto, TypeORM, MikroORM and Effect; the Prisma updateFirst entry ("Any field may stand in where"); the Drizzle update().set() entry ("without a condition").
- **holds in part.** Answer: Rails, Laravel, SQLAlchemy, EF Core, Doctrine, Ecto and MikroORM remember the row as loaded and send only the changed columns.
  - What is true: True while the loaded object itself is edited. It fails when a whole stale object is handed back: SQLAlchemy merge() copies every attribute, and EF Core Update() marks every property modified. The map's table says this; the answer does not. It matters here because the gap spans a language-model call.
  - Shown by: Data-mapper entries "Unit of work with changed-column UPDATE" (merge note) and "Change tracking at the property level" (Update()), both verdict holds. The merge() write-back is marked an inference there.
- **holds.** Answer: Django's plain save(), Hibernate, and Effect's SqlModel repository over a plain model write every column.
  - What is true: The qualifier "over a plain model" is needed and is there: a model whose update fields are optional writes only the keys it is given.
  - Shown by: Verdicts for Django Model.save(), Hibernate default UPDATE, and Effect SqlModel (holds in part, with that correction).
- **holds.** Answer: Prisma and Drizzle track nothing; they write exactly the columns you pass.
  - What is true: In Drizzle, columns declared with $onUpdateFn are added too.
  - Shown by: Verdicts for Prisma updateFirst and Drizzle update().set(values).
- **holds.** Answer: on request seven tools check a version, and the loser gets an error.
  - Shown by: Verdicts for Rails lock_version, JPA/Hibernate @Version, SQLAlchemy version_id_col, EF Core row version, Doctrine #[Version], Ecto optimistic_lock and the MikroORM version property.
- **holds.** Answer: a version says that something changed, not who should win.
  - Shown by: The "Case 2" lines of every version entry, for example Rails ("does not know who should win") and Ecto.
- **holds in part.** Answer: every tool lets you send an UPDATE with your own condition and see whether a row matched.
  - What is true: Two limits are missing from the answer. In SQLAlchemy's ORM session the row count is not the documented signal; RETURNING is. In TypeORM the affected count is not filled by every driver. The first limit appears only under "unverified".
  - Shown by: Verdict for SQLAlchemy update() with rowcount (holds in part); TypeORM update(criteria, partial), UpdateResult.ts "Not all drivers support this".
- **holds.** Answer: PostgreSQL makes the conditional UPDATE safe at its default isolation level, and the seconds spent on the model call do not matter.
  - What is true: It holds for a condition on the row being updated. The map lists that limit, and the unchecked isolation level of a deployed database, under "unverified".
  - Shown by: PostgreSQL verdict "Conditional UPDATE at READ COMMITTED" (transaction-iso.html 13.2.1); docs/knowledge/roadmap.md:644-645 (a plain BEGIN, READ COMMITTED).
- **holds in part.** Answer: this is form A, your code today: name the columns, state the condition, treat zero rows as a lost race.
  - What is true: True for a chat. A Run's update takes the whole next Run and writes every changeable column its status holds, under the status condition. The strict rule allows it: a whole record may be written "under a guard on the field each rival write moves (its status)". So today's code is "changed fields + where" for chats and "model + where" for Runs.
  - Shown by: application/core/chat/infra/data/run.repository.ts:40-43 and 86-98; run-factory.ts:42-53 (`{ ...queued, status }`); chat.repository.ts:26; .claude/rules/data/repositories.md:91-93; lab.md, note on part 370: "a Run's set is the next variant's whole model, as today".
- **holds in part.** Answer: your Postgres probes agree for form A: no field lost, the user's title stayed in every order, one of two simultaneous starts won.
  - What is true: The lines are there. The base probed was a draft over HEAD, and the chat hunk and the part of the Run hunk I read change types, not update bodies. For form A, two live connections were raced once each (P1, P2). The heavier tests, 40 repeats and a rival still uncommitted, have kept output only for the two builds of form B.
  - Shown by: models-runs/draw-base.txt C1-C5, P1, P2, R1, R3, R4; refute-extra-u1.txt and refute-extra-u4.txt lines A1-A3, B1-B4, C, D; the folder holds no such file for the base; research/l11/domain-acts-shape-v4.diff, chat and run repository hunks.
- **holds.** Answer: form B is what change-tracking tools do, is sound, and the title job must still add "only while untitled".
  - What is true: One exception, which the map names further down: a rename to the very title that was read writes nothing.
  - Shown by: writes-take-models.md:184-194, 314, 378; refute-u4.txt C1-C6.
- **refuted.** Answer: form C with a counter would still refuse the user's rename whenever the automatic title landed first.
  - What is true: It refuses the rename only if the title commits between the rename's own read and its write. When the title landed before that read, the rename was written. renameChat reads and writes in consecutive statements, so the window is very short. It would be long only if the browser held the version, as with an ETag. An earlier reviewer had already corrected this very claim.
  - Shown by: draw-u3.txt C3: "rival before the read" WROTE, title=ByUser, at 0 ms and at 1 s; "rival after the read, 1 second" DIED. repository-forms.md, corrected claim "writes | refute | 8": "It dies only if the title commits between those two statements." user-chat-controller.ts:113-115.
- **holds.** Answer: form D works only if taken after the model call, inside a transaction, and your rules forbid it.
  - What is true: By documented behaviour only; it was never built.
  - Shown by: .claude/rules/principles/writes.md:64-65 ("Never a lock ... nor a row lock a read takes (SELECT … FOR UPDATE)"); PostgreSQL verdict on SELECT ... FOR UPDATE.
- **holds.** Answer: your idea of selecting inside the update and writing the differences is TypeORM's save(), which put the other column back when run with a stale full copy.
  - What is true: The run was on an in-memory SQLite build, not on PostgreSQL. The owner's idea also had a variant, a second read by the caller just before the write, which narrows the window and does not close it.
  - Shown by: Verdict TypeORM save() (run on sql.js); lab.md, part 369 and its answer.
- **holds in part.** Form A, known as: "In the tools it is the explicit call you reach for, not what a plain save does."
  - What is true: True for the tools that track objects. In Prisma and Drizzle, naming the columns is the ordinary update; only the extra condition is the caller's addition. The map's own table marks it on by default in those two.
  - Shown by: Entries Prisma updateFirst / updateAndCount and Drizzle update().set(values), "on by default" lines.
- **holds.** Form A holds for all three cases, and every Run write names the status it read.
  - What is true: The case with a refused send lives in two more places the map does not cite, and both carry the status condition: ask-message.use-case.ts:87-90 and the same call in retry-message.use-case.ts (line 71). That a lost completion takes back the context is by reading only.
  - Shown by: user-chat-controller.ts:114-115; title-chat.use-case.ts:61-63; reply-to-message.use-case.ts:77-90, 120-144; git grep of runs.update; draw-base.txt.
- **holds.** Form A, weak at: the title condition is optional and a unit test checks it; a lost title race is a defect that runs the model once more.
  - What is true: More exactly, by reading: the message comes back after the title queue's 120 s, the model is called and billed again, then the chat is found titled and the job is logged as skipped. The use case checks "untitled" only after the model call, so any redelivery pays for that call.
  - Shown by: chat.repository.ts:29; title-chat.use-case.test.ts:46-51; title-chat.use-case.ts:48-63; apps/queues/chat/chat-initialized.handler.ts; docs/knowledge/aws.md, "A failed record returns to the queue".
- **holds in part.** Form A, weak at: the list form is one statement per record, stays half written outside a transaction, and can deadlock (draw-list.txt).
  - What is true: The behaviour was seen, but on lists of the other options: `{ from, to }` pairs, moves or models. The form `update([{ set, where }])` was never compiled or run. That it behaves the same is reasoning from one statement per record.
  - Shown by: writes-take-models.md:125 ("Built in all three options"), 129-137; refute-extra-u4.txt G1, G2, H; chat.repository.ts:43 and run.repository.ts:40-43 have no list; lab.md, part 372: "a list overload added, which nobody compiled".
- **holds in part.** Form B: holds cases 1 and 3 with no condition from the caller; weak at a rename to the title read, and at swapped chats.
  - What is true: All of that is in the probes. Left out: in the first build, a pair made of two different chats wrote one chat's title and context into the other with no error; taking the key from `to` fixed it. Positional `(to, from)` also breaks a strict rule on parameters, which the one-record spelling ends.
  - Shown by: refute-extra-u1.txt E1 ("A title=BofB context=cut") against refute-extra-u4.txt E1; line F in both; writes-take-models.md:319, 326, 345.
- **holds in part.** Form C: held two starts, two titles at once and completing a failed Run; within one millisecond it overwrote; a row with microseconds could not be updated; an integer version fixes the first and third, not the second.
  - What is true: The probe lines are right. Two things are missing: within one millisecond a refused send also failed a Run that a worker had started, and "the user's rename was refused" needs the condition "title landed between the rename's read and write". That a finished reply would be refused depends on the reply using the version read before the model call; with a fresh read just before the write, only a tiny window is left.
  - Shown by: draw-u3.txt C2-C5, M1, P1, P2, R1; R3 at 0 ms: "second write WROTE | row: failed"; C3 before the read; repository-forms.md, corrected claims "refute | 5" and "refute | 8".
- **holds.** Form D: holds by the docs if locked after the model call; the chat's getOne is a relational query with no lock option.
  - Shown by: Verdict Drizzle select().for('update') (relations.ts has no lock key); chat.repository.ts:71-77; writes.md:64-65; user-chat-controller.ts:109-117 and title-chat.use-case.ts:47-64 open no transaction.
- **holds.** Not yet considered, integer version column: not worth it for the three cases.
  - What is true: "In case 2 it can refuse the user" is the right wording; the answer's "whenever" is not. The code sketch was not checked.
  - Shown by: Version entries and verdicts; draw-u3.txt C3.
- **holds.** Not yet considered, xmin: same false refusals as a version, ids reused over the long term.
  - What is true: The code sketch was not checked.
  - Shown by: PostgreSQL verdict on xmin (ddl-system-columns.html); SQLAlchemy and EF Core entries name xmin.
- **holds.** Not yet considered, stricter isolation: it misses a change made before the transaction began, and our repositories turn SQL errors into defects.
  - What is true: The transaction service also turns its own SQL error into a defect, so two places would change.
  - Shown by: packages/db/db-query.ts, orDie; packages/db/db-transaction.ts, run; repos/effect/packages/effect/src/sql/SqlClient.ts:76-137 and 989; PostgreSQL verdict on REPEATABLE READ.
- **refuted.** Not yet considered, the rule inside the SET: the row always matches, so the job cannot tell whether it won.
  - What is true: The row count cannot tell, but RETURNING can. PostgreSQL 18, which this project requires, can return the old and the new value from one UPDATE; comparing the returned title with the proposed one also works unless the two are equal. Keeping the condition in the where is still simpler, and it does not move updatedAt on a loss.
  - Shown by: PostgreSQL entry "Row count and UPDATE ... RETURNING" (verdict holds, dml-returning.html); docs/knowledge/database.md:38 ("needs Postgres 18 or later"). Not run, and I did not check how Drizzle would spell it.
- **holds.** Not yet considered, old value of each changed column in the condition (DIRTY): the rename would need an exception.
  - Shown by: Hibernate DIRTY entry and verdict. The result for this code is reasoning.
- **holds.** Not yet considered, ETag with If-Match: guards only the api; the PATCH already carries the title alone.
  - Shown by: RFC 9110 verdict; apps/rest-api/chat/chat.http.ts:34-39.
- **not judged.** Not yet considered, a trigger that refuses a forbidden status move.
  - What is true: No technique report covers triggers, so the idea has no source behind it. The index it names does exist and allows one active Run per chat.
  - Shown by: The reports hold no trigger entry of this kind; kernel/data/chat/run.table.ts, runs_chat_id_active_index.
- **holds.** Not yet considered, lease or fencing token: a second delivery that finds a Run started fails it while the first worker may still answer; no form A to D closes this.
  - What is true: The probes show it for form A too: when the first delivery started the Run before the second one read it, the row ended failed. The map leaves R2 out of its list of cases seen. The age idea already carries the owner's word in the roadmap.
  - Shown by: draw-base.txt R2 "rival before the read": WROTE, row failed; run-factory.ts:59-66; docs/knowledge/aws.md:339-342; docs/knowledge/roadmap.md:680-689.
- **refuted.** Recommendation: A is the only one of the four forms that holds all three cases, was run on Postgres, and breaks no rule on concurrent writes.
  - What is true: Form B meets all three tests. It was run harder than A, gave the same results but for one harmless case, and the rules reader found that it keeps both concurrency rules. What separates them is that A shows the changed columns and the condition at the call, writes a rename to the same title again, and leaves today's calls as they are.
  - Shown by: writes-take-models.md:365-366 ("U1 keeps a Run's guard", "U1 writes a chat's changed columns alone"), 314, 353; refute-u4.txt. The map itself calls B "sound".
- **holds in part.** Recommendation: A matches the two concurrency rules as written, and a list needs only two facts in the method's doc.
  - What is true: Right for one record. The list form departs from two other rules, whose text must change on the owner's word: write-opens-no-transaction (strict: "a write is one statement") and variation-is-a-value (form: "one call per record").
  - Shown by: .claude/rules/data/repositories.md:76-85; .claude/rules/principles/units.md:71-73; writes-take-models.md:330-331 (F5 and F6, for "every update over a list").
- **holds in part.** Recommendation: the list shape "rests on your own probes, not on a precedent in the tools".
  - What is true: No precedent was studied, that is right. The probes did not use `[{ set, where }]` either, so that shape rests on neither.
  - Shown by: writes-take-models.md:123-141; lab.md, parts 370 to 372.
- **holds.** Techniques table, taken as a whole.
  - What is true: I found no cell that contradicts an entry or verdict. EF Core is left out of the row-lock line because nobody looked it up, not because it was shown to lack one.
  - Shown by: Each row compared with the entries and verdicts supplied; the data-mapper report's "unverified" list for EF Core.

### What the map leaves out

- A source the map does not name: docs/tickets/2026-12-22-1158_chat-domain-unions/research/repositories/repository-forms.md, with writes-report.md beside it. It holds an earlier round on the same question, with four built forms and 19 probes, and it corrects the claim about refused renames that the map repeats.

- A fifth form, `update(model, where)`: the whole model with a condition beside it. It is what Runs do today. For chats it was built ("way 2") and it lost writes: a context write erased a rename and a title erased a context, when the rival landed between the read and the write. The owner's part 377 names "model, set+where -> update", so he should see this result.

- How long the danger lasts depends on where the read stands. Read before the model call, the window is the whole reply. Read again just before the write, it is the gap between two statements. The second read narrows the loss and does not remove it. The map gives this for the lock only.

- Form C is still in a draft of this ticket. L4's v10 text has the price update guarded by the `updatedAt` it was read with, across the fetch of a web page. A later note in lab.md (part 370) reads the owner as moving the price to `set, where`, marked his to correct. If C is rejected, that draft must change, and nothing was run on prices.

- Races that no conditional UPDATE can hold, because the decision reads one row and the write inserts another. The roadmap has one open: a retry and an ask interleave, and an older message gets the newest Run (2026-11-13, claimed by a review, not reproduced). One way out listed there is a row lock on the chat, which the present rule forbids.

- What the loser costs. A lost title race pays for a second model call. A lost completion throws away a paid reply. Two asks at the same instant give the loser a bare 500. The map calls this "a defect" and leaves the choice open, but does not put the price beside it.

- "Untitled" stands in for "the user has not named it". That works because an automatic title is written once. If the product ever refreshes automatic titles, an empty title no longer tells who wrote the current one, and a column saying who set it is needed. The PostgreSQL report shows that form; the map does not mention it.

- Three techniques the reports cover are absent from the list of ideas: one queue per aggregate (handle one chat's messages in turn), splitting columns that share no rule into separate records (the cut context in its own table, so a rename never touches that row), and a lock held outside the database transaction (advisory or cache lock). The first would bear on the duplicate delivery that the map leaves open; the third is a lock, which the rule forbids.

- A delete that lands during a reply or a rename. Zero rows then means "gone", not "lost the race", and form A reports both as the same defect. The map notes that zero rows does not say why, but not for this case.

- Not judged by me: the outside pages behind the entries, and the code sketches under "not yet considered". I ran no test and used no database.

## The sweeps

### Family: Active Record tools: Ruby on Rails Active Record (docs and source at tag v8.1.4.1), Django ORM (docs and source at tag 6.1.4), Laravel Eloquent (source at tag v13.49.0, docs branch 13.x at commit e53aa7b)

Case 1 by default: Rails and Laravel remember what was loaded and send an UPDATE with only the changed columns (plus the timestamp), so a stale object does not put another column back. Django's plain save() does the opposite: it writes every loaded column, so the later save overwrites the other writer's column; the caller must pass update_fields or use QuerySet.update(). None of the three protects case 2 or case 3 by default: the UPDATE of a normal save finds the row by primary key only, and the last write wins silently. Rails is the only one with built-in optimistic locking (a version number checked in the WHERE of the UPDATE): adding an integer column lock_version turns it on, and the loser gets ActiveRecord::StaleObjectError. A text search found no optimistic locking in Django's docs and ORM source or in Laravel's docs and database source. All three offer a row lock (SELECT ... FOR UPDATE), but it lives only as long as the transaction, so it cannot cover a seconds-long gap outside one; it can only be taken after the gap, to re-read and check. All three also offer an UPDATE with a free WHERE that returns a row count (update_all, QuerySet.update, Eloquent update). That is the tool that fits case 3, and case 2 when the rule can be written as a condition on the row; zero rows means the write lost, and the caller must look at the count, because no error is raised. No page I read shows this guard as a named state-machine recipe; the docs show the call and the returned count, and applying it to a status or a rename is my reading. Rails' own docs warn that writing only changed columns is not enough alone, because a new value may have been computed from a stale read.

#### Ruby on Rails Active Record 8.1.4.1: Dirty tracking with partial updates (config.active_record.partial_updates)

- **How it works:** Each object remembers the value every attribute had when it was loaded. On save, only the names of changed attributes go into the UPDATE, plus updated_at. Nothing is compared with the row in the database: the WHERE holds the primary key only. Example: `book.title = "Algorithms, second edition"; book.save!` gives, in the guide, `UPDATE books SET updated_at = "2009-02-07 18:05:56", title = "Algorithms, second edition" WHERE id = 1`.
- **On by default:** Yes. partial_updates defaults to true. (Its sister for INSERT, partial_inserts, defaults to false from the 7.0 defaults on; it does not matter here.)
- **Solves:** Case 1: yes, by default. A stale object that changed only the title does not touch the summary. Case 2: no, the later save wins. Case 3: no, both savers write status with no check. Also from the source: if the caller assigns the same value it loaded, the attribute is not dirty and nothing is written, even if the row has since changed.
- **On conflict:** Silence. Without a version column _update_row returns the affected row count and create_or_update only checks that the result is not false, so even zero rows (the row was deleted) does not raise.
- **Cost:** No extra column, no extra read. The docs warn that two partial updates can together leave a combination neither writer saw, or a value computed from an old read. updated_at is always last write wins.
- **Source:** https://github.com/rails/rails/blob/v8.1.4.1/guides/source/configuring.md#L1239-L1241 : "Is a boolean value and controls whether or not partial writes are used when updating existing records (i.e. whether updates only set attributes that are dirty). Note that when using partial updates, you should also use optimistic locking `config.active_record.lock_optimistically` since concurrent updates may write attributes based on a possibly stale read state. The default value is `true`." Code: https://github.com/rails/rails/blob/v8.1.4.1/activerecord/lib/active_record/attribute_methods/dirty.rb#L245-L247 : "partial_updates? ? changed_attribute_names_to_save : attribute_names". WHERE by primary key and the row count: activerecord/lib/active_record/persistence.rb#L884-L948 at the same tag. SQL example: guides/source/active_record_querying.md#L2349-L2364.

#### Ruby on Rails Active Record 8.1.4.1: Optimistic locking (lock_version, ActiveRecord::StaleObjectError)

- **How it works:** The table has an integer column lock_version, loaded with the row. Every save adds 1 to it in the SET part and puts the loaded value into the WHERE, so in effect: `UPDATE people SET first_name = 'Michael', lock_version = 1 WHERE id = 1 AND lock_version = 0` (SQL written by me from the code, not quoted). If the UPDATE did not touch exactly one row, Rails raises. Example from the docs: p1 and p2 load the same person; p1.save works; `p2.save # Raises an ActiveRecord::StaleObjectError`.
- **On by default:** The switch lock_optimistically is true by default, but it acts only when the table has the lock_version column. So: declare the column (or name another by self.locking_column).
- **Solves:** Case 1: no overwrite, but it is stricter than needed: the second writer fails even though it changed a different column, because the version covers the whole row. Case 2: detects the clash but does not know who should win; the caller must reload and apply the rule. Case 3: yes, for two workers that both loaded the old version only one save succeeds; the loser must re-read the status before trying again. It works across a long gap outside a transaction, because the version travels with the loaded object.
- **On conflict:** ActiveRecord::StaleObjectError, and the update is ignored. In a web request Rails maps this error to the status :conflict (configuring.md#L2282). A destroy of a stale object raises too.
- **Cost:** One integer column and a rescue with a reload and retry that the application writes itself; the docs show such a loop, with_optimistic_retry, in the comment of reload. A blind retry in case 2 or 3 would repeat the lost write, so the rule must be checked again. For web forms the version must be sent to the form and back.
- **Source:** https://github.com/rails/rails/blob/v8.1.4.1/activerecord/lib/active_record/locking/optimistic.rb#L16-L43 : "Active Record supports optimistic locking if the +lock_version+ field is present. Each update to the record increments the integer column +lock_version+ and the locking facilities ensure that records instantiated twice will let the last one saved raise a +StaleObjectError+ if the first was also updated." and "You're then responsible for dealing with the conflict by rescuing the exception and either rolling back, merging, or otherwise apply the business logic needed to resolve the conflict." Code, same file #L92-L129: "if affected_rows != 1" / "raise ActiveRecord::StaleObjectError.new(self, attempted_action)"; WHERE part #L154-L159. Rendered page (Rails 8.1.4.1): https://api.rubyonrails.org/classes/ActiveRecord/Locking/Optimistic.html . Retry loop: persistence.rb#L757-L772.

#### Ruby on Rails Active Record 8.1.4.1: Pessimistic locking (lock, lock!, with_lock)

- **How it works:** `Account.lock.find(1)` sends `select * from accounts where id=1 for update`. `account.lock!` re-reads one already loaded record with FOR UPDATE. `account.with_lock do ... end` opens a transaction, re-reads the record with the lock, then runs the block, so the block sees fresh values. Another clause can be passed, such as `lock("FOR UPDATE NOWAIT")`.
- **On by default:** No. The caller asks for it on each read, inside a transaction.
- **Solves:** Cases 1, 2 and 3 for the work done inside the block, if every writer that decides from the old value takes the same lock and checks the re-read value (for example, returns if the status is no longer queued). It does not cover the long gap: the lock is held only within the transaction, so it must be taken after the slow call, not around it.
- **On conflict:** The second caller waits. With NOWAIT the database refuses at once; which Rails error that becomes I did not check. lock! raises a RuntimeError if the object has unsaved changes: "Locking a record with unpersisted changes is not supported."
- **Cost:** One extra read per lock, a held row lock and an open transaction; other writers wait. The caller must write the check after the lock.
- **Source:** https://github.com/rails/rails/blob/v8.1.4.1/activerecord/lib/active_record/locking/pessimistic.rb#L45-L55 : "You can start a transaction and acquire the lock in one go by calling <tt>with_lock</tt> with a block. The block is called from within a transaction, the object is already locked." and #L65-L68: "Obtain a row lock on this record. Reloads the record to obtain the requested lock." Guide: guides/source/active_record_querying.md#L2340-L2395 at the same tag.

#### Ruby on Rails Active Record 8.1.4.1: update_all on a relation with a condition (compare in the WHERE, check the row count)

- **How it works:** One UPDATE is built from the relation's conditions and sent straight to the database; it returns how many rows it changed. The docs' example is `Book.where('title LIKE ?', '%Rails%').update_all(author: 'David')`. The same call used as a guard (my example, not in the docs): `Job.where(id: 1, status: 'queued').update_all(status: 'started')` sends `UPDATE jobs SET status = 'started' WHERE id = 1 AND status = 'queued'`; 1 means this worker won, 0 means it lost.
- **On by default:** No. The caller writes the condition.
- **Solves:** Case 1: yes, only the named columns are set. Case 2: yes when the rule can be written as a condition on the row (for example, write the generated title only where the title was not set by hand); the winner's write stays unconditional and marks the row. Case 3: yes, the old status in the WHERE lets one move through. No transaction has to span the gap.
- **On conflict:** The number 0, no error. If the caller does not look at the number, the loss is silent.
- **Cost:** No validations, no callbacks, no automatic updated_at, and objects in memory stay stale. If the table has lock_version and the updates are given as a hash, Rails also adds 1 to it, so objects loaded earlier will then fail their save; with a string of SQL it does not. A 0 does not say whether the row is missing or in another state.
- **Source:** https://github.com/rails/rails/blob/v8.1.4.1/activerecord/lib/active_record/relation.rb#L575-L579 : "It does not instantiate the involved models and it does not trigger Active Record callbacks or validations. However, values passed to #update_all will still go through Active Record's normal type casting and serialization. Returns the number of rows affected." and "Note: As Active Record callbacks are not triggered, this method will not automatically update +updated_at+/+updated_on+ columns." lock_version increment: same file #L619-L626.

#### Ruby on Rails Active Record 8.1.4.1: update_column / update_columns

- **How it works:** Sends an UPDATE at once with only the columns given, for one loaded record: `user.update_columns(last_request_at: Time.current)`. The WHERE is the primary key, and also the loaded lock_version when the table has that column (the same _query_constraints_hash is used).
- **On by default:** No, called by name.
- **Solves:** Case 1: yes, only the named columns are written. Case 2 and 3: no, the method takes no condition of its own. With a lock_version column a stale object changes nothing, but the version is not raised by this call, so other loaded objects do not notice the change.
- **On conflict:** Returns true if exactly one row was changed, else false. It does not raise StaleObjectError.
- **Cost:** Skips validations, callbacks and, unless touch: true is passed, updated_at. With optimistic locking it writes past the version count.
- **Source:** https://github.com/rails/rails/blob/v8.1.4.1/activerecord/lib/active_record/persistence.rb#L590-L602 : "This is the fastest way to update attributes because it goes straight to the database, but take into account that in consequence the regular update procedures are totally bypassed. In particular: * \Validations are skipped. * \Callbacks are skipped." Code, same file #L640-L651: "update_constraints = _query_constraints_hash" ... "affected_rows == 1". The lock_version parts are read from the code (locking/optimistic.rb#L154-L159), not stated in the docs.

#### Ruby on Rails Active Record 8.1.4.1: enum status methods (conversation.archived!)

- **How it works:** An enum gives a named set of states and methods to move into them. `conversation.archived!` is defined as update!(status: value), a normal save. No earlier state is compared; the WHERE is the primary key (plus lock_version if present).
- **On by default:** The methods come with declaring `enum :status, [...]`; there is no guard on moves.
- **Solves:** Listed because it looks like a life-cycle tool and is not one for concurrency: it does not solve case 3 alone. Two workers calling started! both succeed. It needs lock_version, a row lock with a check, or update_all with a condition.
- **On conflict:** Silence, or StaleObjectError if the table has lock_version.
- **Cost:** None in SQL; the risk is to take it for a guard.
- **Source:** https://github.com/rails/rails/blob/v8.1.4.1/activerecord/lib/active_record/enum.rb#L309-L311 : "# def active!() update!(status: 0) end" ... "define_method("#{value_method_name}!") { update!(name => value) }". Docs in the same file #L14-L17: "# conversation.update! status: 0" / "conversation.active!".

#### Django ORM 6.1.4: Model.save() with no arguments (the default)

- **How it works:** There is no tracking of changed fields. save() takes the current in-memory value of every non-key field and sends one UPDATE by primary key: `product.name = "x"; product.save()` sets all columns of the row. If the UPDATE matches no row, Django sends an INSERT. Exception: fields skipped at load time by only() or defer() are left out.
- **On by default:** Yes, this is the default.
- **Solves:** None of the cases. Case 1: this is the bug itself: a stale object puts the other writer's column back to its old value. Cases 2 and 3: last write wins.
- **On conflict:** Silence. If the row was deleted meanwhile, the fallback INSERT can create it again (this follows from the documented algorithm; I did not run it).
- **Cost:** Lost columns under concurrency, and a wider UPDATE than needed.
- **Source:** https://github.com/django/django/blob/6.1.4/docs/ref/models/instances.txt#L689-L691 : "A value of ``None`` will perform an update on all fields." (None is the default in the signature, line 446.) Same file #L574-L578: "If the object's primary key attribute is *not* set or if the ``UPDATE`` didn't update anything (e.g. if primary key is set to a value that doesn't exist in the database), Django executes an ``INSERT``." Same file #L695-L700: "only the fields loaded from the DB will get updated. In effect there is an automatic ``update_fields`` in this case." Code: https://github.com/django/django/blob/6.1.4/django/db/models/base.py#L1084-L1126 and #L1223. Rendered: https://docs.djangoproject.com/en/6.1/ref/models/instances/

#### Django ORM 6.1.4: save(update_fields=[...])

- **How it works:** The caller names the columns to write; the UPDATE holds only those, by primary key: `product.name = "Name changed again"; product.save(update_fields=["name"])`. Nothing is compared with the row.
- **On by default:** No. Passed on each call.
- **Solves:** Case 1: yes, if every writer passes it. Case 2 and 3: no, last write wins; there is no place for a condition.
- **On conflict:** Silence when another process changed the same column. If the row no longer exists, it raises Model.NotUpdated (new in 6.0; a plain DatabaseError before) and does not insert.
- **Cost:** The caller keeps the list right by hand. Fields that fill themselves on save, such as a date with auto_now=True, are not updated unless listed.
- **Source:** https://github.com/django/django/blob/6.1.4/docs/ref/models/instances.txt#L680-L693 : "If ``save()`` is passed a list of field names in keyword argument ``update_fields``, only the fields named in that list will be updated." and #L704-L708: "For example, this means that date/time fields with ``auto_now=True`` will not be updated unless they are included in the ``update_fields``." NotUpdated: same file #L627-L631 and django/db/models/base.py#L1155-L1158, "Save with update_fields did not affect any rows."

#### Django ORM 6.1.4: QuerySet.filter(...).update(...) with the returned row count

- **How it works:** One UPDATE sets only the named fields on the rows the filter matches, and returns how many rows matched: `Entry.objects.filter(id=64).update(comments_on=True)` returns 1; a filter that matches nothing returns 0. As a guard (my example, not in the docs): `Job.objects.filter(id=1, status="queued").update(status="started")` sends `UPDATE ... SET status = 'started' WHERE id = 1 AND status = 'queued'`.
- **On by default:** No. The caller uses it instead of save().
- **Solves:** Case 1: yes. Case 2: yes when the rule can be put into filter(). Case 3: yes, by filtering on the old status and checking for 1. It needs no transaction across the gap. The docs name the race it avoids (between load and save) but show no status example.
- **On conflict:** The number 0, no error.
- **Cost:** Skips save() overrides and the pre_save and post_save signals; objects in memory stay stale. The count is of rows matched, which the docs say may differ from rows really changed; for a guard on the old status, matched is what is needed. On MySQL a filter over related tables may turn into a SELECT and then an UPDATE, which brings a race back.
- **Source:** https://github.com/django/django/blob/6.1.4/docs/ref/models/querysets.txt#L2955-L2957 : "Performs an SQL update query for the specified fields, and returns the number of rows matched (which may not be equal to the number of rows updated if some rows already have the new value)." and #L3020-L3022: "Using ``update()`` also prevents a race condition wherein something might change in your database in the short period of time between loading the object and calling ``save()``." MySQL note #L3026-L3030; signals #L3032-L3037. Rendered: https://docs.djangoproject.com/en/6.1/ref/models/querysets/#update

#### Django ORM 6.1.4: F() expressions (the new value is computed by the database)

- **How it works:** Instead of a value computed in Python, the UPDATE carries an expression over the column's current value: `reporter.stories_filed = F("stories_filed") + 1; reporter.save()`, or `reporter.update(stories_filed=F("stories_filed") + 1)`. The SET part is then in effect `stories_filed = stories_filed + 1`.
- **On by default:** No.
- **Solves:** It protects one kind of case 2: a new value computed from the old one (counters), where both changes should count. It does not solve case 1 (a plain save() still writes all the other fields), nor a rule about who wins, nor case 3 alone.
- **On conflict:** There is no loser: both changes are applied one after the other.
- **Cost:** Works only for what SQL can express. After save() the field is read back in the same query on SQLite, PostgreSQL and Oracle, and by a later read on MySQL and MariaDB.
- **Source:** https://github.com/django/django/blob/6.1.4/docs/ref/models/expressions.txt#L207-L221 : "If two Python threads execute the code in the first example above, one thread could retrieve, increment, and save a field's value after the other has retrieved it from the database. The value that the second thread saves will be based on the original value; the work of the first thread will be lost." and "If the database is responsible for updating the field, the process is more robust: it will only ever update the field based on the value of the field in the database when the save() or update() is executed" (cross-reference markup shortened). Rendered: https://docs.djangoproject.com/en/6.1/ref/models/expressions/#avoiding-race-conditions-using-f

#### Django ORM 6.1.4: select_for_update()

- **How it works:** `Entry.objects.select_for_update().filter(author=request.user)` read inside `transaction.atomic()` sends SELECT ... FOR UPDATE and holds the rows until the transaction ends. An object already in memory can be re-read under a lock: `obj.refresh_from_db(from_queryset=MyModel.objects.select_for_update())`. Options: nowait, skip_locked, of, no_key.
- **On by default:** No. (update_or_create() uses it inside itself and then saves only the given defaults and the self-filling fields: django/db/models/query.py#L1109-L1135.)
- **Solves:** Cases 1, 2 and 3 inside the transaction, if the row is read under the lock, checked, then written, and other deciding writers lock too. Not across a slow call outside the transaction: take the lock after the call and re-check.
- **On conflict:** The second reader waits. nowait=True raises DatabaseError; skip_locked=True leaves the locked rows out of the result. Used outside a transaction it raises TransactionManagementError.
- **Cost:** A held lock and an open transaction. On SQLite it does nothing and gives no error. By default it also locks the rows joined by select_related. Django's TestCase wraps tests in a transaction, so it hides a missing atomic().
- **Source:** https://github.com/django/django/blob/6.1.4/docs/ref/models/querysets.txt#L1947-L1973 : "Returns a queryset that will lock rows until the end of the transaction, generating a ``SELECT ... FOR UPDATE`` SQL statement on supported databases." and "Usually, if another transaction has already acquired a lock on one of the selected rows, the query will block until the lock is released." Outside a transaction #L2029-L2034; SQLite #L2036-L2039; TestCase #L2043-L2049. Locked refresh: docs/ref/models/instances.txt#L239-L242.

#### Django ORM 6.1.4: Optimistic locking: none found built in

- **How it works:** I searched the checkout of tag 6.1.4 (folders docs, django/db, django/contrib) for the words optimistic, lost update and StaleObject, ignoring case, and got no match. The parts for building it by hand exist: filter(id=..., version=loaded).update(..., version=F("version") + 1) and a check of the count (my composition, not shown in the docs).
- **On by default:** No, and there is nothing to declare.
- **Solves:** Built in: none. Built by hand it would detect a change to the row in all three cases, as Rails' lock_version does.
- **On conflict:** Built by hand: the number 0 from update(); any error is the application's own.
- **Cost:** A version column, the check, and the discipline that every writer raises the version.
- **Source:** Command: git grep -n -i 'optimistic\|lost update\|StaleObject' in a checkout of https://github.com/django/django at tag 6.1.4 (commit 839abf0081a919cce3b73c11830df1a3482f2443), folders docs, django/db, django/contrib: exit code 1, no lines. This shows the words are absent, not a statement by the Django authors.

#### Laravel Eloquent 13 (framework v13.49.0): Dirty attributes: save() writes only what changed

- **How it works:** The model keeps the values it was loaded with. save() on an existing model sends an UPDATE only if something is dirty, with only the changed attributes plus updated_at, and finds the row by its key: `$user->title = 'Painter'; $user->save();` writes title and updated_at. Nothing is compared with the row in the database.
- **On by default:** Yes.
- **Solves:** Case 1: yes, by default. Case 2: no, last write wins. Case 3: no check. As in Rails, assigning the value that was loaded is not a change and writes nothing.
- **On conflict:** Silence. performUpdate does not look at the affected row count and returns true, so save() reports success even if no row matched.
- **Cost:** No extra column or read. updated_at is last write wins. A JSON or array column counts as one column, so two changes inside it still overwrite each other (my inference from the per-attribute comparison).
- **Source:** https://github.com/laravel/framework/blob/v13.49.0/src/Illuminate/Database/Eloquent/Model.php#L1575-L1594 : "$dirty = $this->getDirtyForUpdate();" / "if (count($dirty) > 0) {" / "$this->setKeysForSaveQuery($query)->update($dirty);" ... "return true;". getDirty: src/Illuminate/Database/Eloquent/Concerns/HasAttributes.php#L2374-L2400, "Get the attributes that have been changed since the last sync." The docs page describes the tracking, not the SQL: https://github.com/laravel/docs/blob/e53aa7b71f4c66be6412ee2f7c64c09819a607b6/eloquent.md?plain=1#L929-L931 : "The `isDirty` method determines if any of the model's attributes have been changed since the model was retrieved."

#### Laravel Eloquent and query builder 13 (framework v13.49.0): where(...)->update([...]) with the returned count (docs: mass updates)

- **How it works:** One UPDATE over the rows that match the conditions, setting only the given columns; Eloquent adds updated_at. Docs example: `Flight::where('active', 1)->where('destination', 'San Diego')->update(['delayed' => 1]);`. As a guard (my example, not in the docs): `Job::where('id', 1)->where('status', 'queued')->update(['status' => 'started'])`, then check for 1.
- **On by default:** No.
- **Solves:** Case 1: yes. Case 2: yes when the rule can be a where. Case 3: yes, with the old status in the where.
- **On conflict:** The number 0, no error.
- **Cost:** The model events saving, saved, updating and updated do not fire; loaded models stay stale.
- **Source:** https://github.com/laravel/docs/blob/e53aa7b71f4c66be6412ee2f7c64c09819a607b6/eloquent.md?plain=1#L913-L924 : "The `update` method expects an array of column and value pairs representing the columns that should be updated. The `update` method returns the number of affected rows." and "When issuing a mass update via Eloquent, the `saving`, `saved`, `updating`, and `updated` model events will not be fired for the updated models." updated_at: https://github.com/laravel/framework/blob/v13.49.0/src/Illuminate/Database/Eloquent/Builder.php#L1327-L1330. Query builder: queries.md#L1492 at the same docs commit.

#### Laravel Eloquent and query builder 13 (framework v13.49.0): Pessimistic locking (lockForUpdate, sharedLock, lockForNoKeyUpdate, refreshForUpdate)

- **How it works:** `DB::table('users')->where('votes', '>', 100)->lockForUpdate()->get()` reads the rows with a "for update" lock; sharedLock() takes a read lock that others can share but that blocks changes. `$flight->refreshForUpdate()` re-reads a loaded model with FOR UPDATE inside DB::transaction. The docs' example locks both rows, checks the balance, throws if it is too low, then updates.
- **On by default:** No.
- **Solves:** With lockForUpdate or refreshForUpdate: cases 1, 2 and 3 inside the transaction, if the code checks the freshly read value before writing. It does not cover the long gap; lock after the slow call. With sharedLock, two transactions can both hold the read lock and then both try to write, so it is the wrong lock for case 3 (my inference from the docs' description).
- **On conflict:** The second reader waits for the lock (my reading of "prevents"; the page does not say wait or fail). No Laravel-specific error is named there.
- **Cost:** A held lock and an open transaction. Unlike Django, Laravel does not refuse the call outside a transaction: the docs only recommend one.
- **Source:** https://github.com/laravel/docs/blob/e53aa7b71f4c66be6412ee2f7c64c09819a607b6/queries.md?plain=1#L1586-L1641 : "A shared lock prevents the selected rows from being modified until your transaction is committed", "A \"for update\" lock prevents the selected records from being modified or from being selected with another shared lock", "While not obligatory, it is recommended to wrap pessimistic locks within a [transaction]". refreshForUpdate: eloquent.md#L522-L530, "If you need to refresh a model and acquire a pessimistic lock within a transaction, you may use the `refreshForUpdate` method." and framework Model.php#L2220-L2229.

#### Laravel 13 cache component (docs branch 13.x): Atomic locks (Cache::lock): a lock with a time limit, outside the database transaction

- **How it works:** A named lock is kept in a shared store (Redis, Memcached, DynamoDB, the database and others) for a set number of seconds: `$lock = Cache::lock('foo', 10); if ($lock->get()) { ... $lock->release(); }`. It can be taken in a web request and released in a queued job by an owner token, and extended with refresh(). It is not part of Eloquent and compares nothing in the row.
- **On by default:** No.
- **Solves:** It is the one Laravel tool here that can span a slow call without an open transaction. It helps cases 1 to 3 only if every writer takes the same lock and reads the row after taking it. It holds no rule about who wins. If the lock runs out during the call, a second worker can enter, so a check in the UPDATE is still needed (my reading, not a docs sentence).
- **On conflict:** get() reports that the lock was not acquired; block(5) waits, then throws LockTimeoutException.
- **Cost:** A shared store all servers reach, a time limit to choose, and code to extend or release the lock. Writers that skip the lock are not stopped.
- **Source:** https://github.com/laravel/docs/blob/e53aa7b71f4c66be6412ee2f7c64c09819a607b6/cache.md?plain=1#L498-L599 : "Atomic locks allow for the manipulation of distributed locks without worrying about race conditions.", "If the lock cannot be acquired within the specified time limit, an `Illuminate\Contracts\Cache\LockTimeoutException` will be thrown", "This is useful for long-running operations where you prefer to acquire a short lock and periodically extend it instead of acquiring a lock with a very long expiration time".

#### Laravel Eloquent 13 (framework v13.49.0): Optimistic locking: none found built in

- **How it works:** I searched the framework's src/Illuminate/Database folder at v13.49.0 for optimistic, StaleModel, lock_version and StaleObject, and the 13.x docs for optimistic and lost update. The source gave no match; the docs gave only an unrelated weather example. By hand it would be a version column in where() and in update(), with a check of the count (my composition).
- **On by default:** No, and there is nothing to declare.
- **Solves:** Built in: none.
- **On conflict:** Nothing built in; by hand, the number 0.
- **Cost:** A version column, the check, and every writer must follow it.
- **Source:** Command: git grep -n -i 'optimistic\|StaleModel\|lock_version\|StaleObject' -- src/Illuminate/Database in https://github.com/laravel/framework at v13.49.0 (commit c784622ee7ca60c909fe97bd02acbd26bc1df6ac): no lines. git grep -n -i 'optimistic\|lost update\|stale' in https://github.com/laravel/docs at e53aa7b71f4c66be6412ee2f7c64c09819a607b6: the only 'optimistic' lines are mcp.md:350-351 (a weather tool's name). This shows the words are absent, not a statement by the authors.

#### PostgreSQL 19 documentation (the database under these tools; background, not a member of the family): Why an UPDATE with the old status in its WHERE lets only one writer through (READ COMMITTED isolation)

- **How it works:** Two workers send `UPDATE ... SET status = 'started' WHERE id = 1 AND status = 'queued'` at once. The second waits for the first to commit, then PostgreSQL checks the WHERE again against the new version of the row. The status is now 'started', so the second updates zero rows.
- **On by default:** Yes for an UPDATE at the READ COMMITTED level, which is the level the quoted passage describes.
- **Solves:** It is the base for case 3, and for case 2 with a condition, in update_all, QuerySet.update and Eloquent update. It is also why Rails' lock_version check is safe.
- **On conflict:** Zero rows at READ COMMITTED. At REPEATABLE READ the second transaction fails with "ERROR: could not serialize access due to concurrent update" and must be retried from the start.
- **Cost:** The second writer waits for the first one's transaction to end, so that transaction should be short.
- **Source:** https://www.postgresql.org/docs/current/transaction-iso.html (version 19 when read): "If the first updater commits, the second updater will ignore the row if the first updater deleted it, otherwise it will attempt to apply its operation to the updated version of the row. The search condition of the command (the WHERE clause) is re-evaluated to see if the updated version of the row still matches the search condition."

Unverified in this family:

- Nothing was run: no Rails, Django or Laravel program was executed. The behaviour is taken from the docs and the source at the tags named. SQL marked as mine was written from the code or the API, not captured from a run.
- No page I read for the three tools shows 'UPDATE ... WHERE status = <old status>' as a named state-machine recipe. The docs show a conditional update and its row count; its use for a life cycle or a rename rule is my application of them.
- Whether the Django project ever discussed or refused built-in optimistic locking or changed-field tracking: its ticket tracker refused automated reading (robots.txt), so I did not read it. The absence claim rests on the text search of tag 6.1.4 only.
- Which Rails error a NOWAIT lock failure becomes, and what Laravel raises on a lock wait timeout, were not looked up.
- Third-party packages that add optimistic locking to Django or Laravel, or state-machine packages for any of the three, were not read; they are not part of these tools.
- How MySQL, SQLite or other databases behave when two conditional updates race was not read; only the PostgreSQL page was.
- The Laravel docs are a moving branch (13.x) with no release tag, so they are cited at a commit of 22 December 2026, next to framework v13.49.0.

### Family: Data Mapper and Unit of Work tools: Hibernate ORM / Jakarta Persistence, SQLAlchemy ORM, Entity Framework Core, Doctrine ORM

These tools keep a copy of each row as it was loaded and compare it with the object when changes are saved, so they know which columns changed. By default SQLAlchemy, EF Core and Doctrine put only the changed columns into the UPDATE, so case 1 loses nothing when the loaded object itself is edited and saved. Hibernate is the exception: its default UPDATE sets every column except the id, so in case 1 the later write puts the other column back to its old value; @DynamicUpdate switches it to changed columns only. That protection is weakened in the three other tools when a whole stale object is handed back from outside (merge() in Hibernate and SQLAlchemy, Update() in EF Core), because the tool then writes or compares every value of the stale copy. None of the four checks for a concurrent change unless asked: without a version column or token, the WHERE clause holds only the primary key, so in cases 2 and 3 the last write wins silently. On request, all four offer the same main tool, a version column: the UPDATE says WHERE id = ? AND version = ?, zero matched rows means somebody else wrote first, and the tool throws an error (OptimisticLockException, StaleDataError, DbUpdateConcurrencyException). This check needs no open transaction between read and write, so it fits a gap of seconds, provided the originally read version is kept across the gap. A version column solves case 3 (one move wins, the other gets an error), but it also rejects the harmless case 1, and in case 2 it only detects the clash: the application must reload, apply its business rule and retry. Hibernate (OptimisticLockType.DIRTY or ALL) and EF Core (a concurrency token on an ordinary column) can also compare old column values instead of a version, which lets disjoint changes pass. All four can take a row lock (SELECT ... FOR UPDATE), but the lock lives only as long as the transaction, so it does not cover the gap. Each also has a direct UPDATE with a custom WHERE and a count of affected rows; this skips the version check, and zero rows is not an error unless the caller checks for it.

#### Hibernate ORM 7.4 (guide read from source at tag 7.4.18, released 2026-12-07): Automatic dirty checking with the default full-column UPDATE

- **How it works:** A loaded entity is watched; on flush (the moment pending changes are sent as SQL) Hibernate finds what changed and sends an UPDATE. The UPDATE sets every column except the id, whichever one changed. Changing only the price of a Product gives: UPDATE Product SET description = ?, name = ?, price_cents = ?, quantity = ? WHERE id = ?. Nothing is compared with the current row.
- **On by default:** Yes. This is what happens in case 1 by default.
- **Solves:** None of the three. Case 1: the UPDATE carries the stale value of the other column and puts it back (this follows from the quoted SQL). The guide shows exactly this loss for an attribute left out of version checking: Alice's UPDATE sets callCount back to 0 after Bob set it to 1. Cases 2 and 3: last write wins.
- **On conflict:** Silence.
- **Cost:** Lost updates. The guide lists the reasons for the default as better JDBC statement caching and batching, and the downside as redundant index updates.
- **Source:** https://raw.githubusercontent.com/hibernate/hibernate-orm/7.4.18/documentation/src/main/asciidoc/userguide/chapters/pc/PersistenceContext.adoc, line 702: "By default, when you modify an entity, all columns but the identifier are being set during update." SQL: same folder, extras/pc-managed-state-update-example.sql. Loss example: https://raw.githubusercontent.com/hibernate/hibernate-orm/7.4.18/documentation/src/main/asciidoc/userguide/chapters/locking/Locking.adoc: "Although there is no conflict between Bob and Alice, Alice's UPDATE overrides Bob's change to the `callCount` attribute."

#### Hibernate ORM 7.4 (tag 7.4.18): @DynamicUpdate

- **How it works:** An annotation on the entity class. The UPDATE is built at run time and names only the changed columns: UPDATE Product SET price_cents = ? WHERE id = ?. The WHERE clause still holds only the id, plus the version if there is one.
- **On by default:** No. Declare @DynamicUpdate on each entity class.
- **Solves:** Case 1: yes, when the loaded entity itself is edited. Not when a stale detached copy is merged (see the merge entry). Cases 2 and 3: no, nothing is compared.
- **On conflict:** Silence in cases 2 and 3.
- **Cost:** SQL is generated at run time. The two advantages the guide names for the default form (statement caching, batching) belong to the full-column form.
- **Source:** https://raw.githubusercontent.com/hibernate/hibernate-orm/7.4.18/hibernate-core/src/main/java/org/hibernate/annotations/DynamicUpdate.java: "Specifies that SQL {@code update} statements for the annotated entity are generated dynamically, and only include columns which are actually being updated." and "However, there is a cost associated with generating the SQL at runtime." Guide, PersistenceContext.adoc at the same tag: "The dynamic update allows you to set just the columns that were modified in the associated entity."

#### Jakarta Persistence 3.2 (spec dated April 10, 2024) and Hibernate ORM 7.4 (tag 7.4.18): @Version with OptimisticLockException

- **How it works:** A field marked @Version maps to a number or timestamp column. It is read with the row, put into the WHERE clause of each UPDATE or DELETE, and changed by each write. A sample from the guide: update Phone set callCount = 0, "number" = '+123-456-7890', version = 1 where id = 1 and version = 0. Zero updated rows means another writer came first.
- **On by default:** No. The check is automatic only for an entity that declares a @Version attribute.
- **Solves:** Case 1: nothing is lost, but the second writer is rejected even though the columns differ; @OptimisticLock(excluded = true) removes a column from the check, and the guide warns that this column can then be lost. Case 2: the clash is detected, but the business rule is not applied; the application decides on retry. Case 3: yes, of two moves from the same version only one matches. It works across the gap without an open transaction, as long as the version read at the start is the one checked.
- **On conflict:** jakarta.persistence.OptimisticLockException, and the transaction is marked for rollback. It may appear only at flush or commit. Hibernate's guide says to discard the session as well.
- **Cost:** An extra column, a reload and retry written by the application, and false conflicts between disjoint changes. The spec ties the check to an entity having a version; bulk update queries bypass it.
- **Source:** https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2, section 3.5.1: "Optimistic lock verification ensures that an update of a given item is successful only when no intervening transaction has already updated the item, preventing the loss of updates made by such intervening transactions." Section 3.5.5: "An OptimisticLockException always causes the transaction to be marked for rollback. Refreshing objects or reloading objects in a new transaction context and then retrying the transaction is a potential response to an OptimisticLockException." Hibernate: https://raw.githubusercontent.com/hibernate/hibernate-orm/7.4.18/documentation/src/main/asciidoc/introduction/Interacting.adoc: "A version check is included in the `where` clause of every SQL `update` or `delete` statement for a versioned entity." Locking.adoc: "By default, every entity attribute modification is going to trigger a version incrementation."

#### Hibernate ORM 7.4 (tag 7.4.18): Versionless optimistic locking, @OptimisticLocking(type = OptimisticLockType.DIRTY)

- **How it works:** No version column. For each changed column, the old value as loaded is added to the WHERE clause. Changing the city gives: UPDATE Person SET city=? WHERE id=? and city=?, with the new city, the id and the old city bound. The guide says to use it together with @DynamicUpdate.
- **On by default:** No. Declare @OptimisticLocking(type = OptimisticLockType.DIRTY) and @DynamicUpdate on the entity.
- **Solves:** Case 1: yes, and both writers succeed, because each checks only its own column. Case 2: the clash is detected whichever writer comes second, so a rule such as 'the user always wins' still needs a retry when the user is second (inference from the SQL). Case 3: yes when the status is the changed column, because the old status is in the WHERE clause (inference from the SQL).
- **On conflict:** OptimisticLockException, inferred from zero updated rows.
- **Cost:** No extra column. The old values must still be in memory, so the loaded entity must be kept across the gap. For detached copies the guide also asks for @SelectBeforeUpdate, which I could not find in this version. Only changed columns are guarded: a decision based on a column that was read but not changed is not protected (inference).
- **Source:** https://raw.githubusercontent.com/hibernate/hibernate-orm/7.4.18/documentation/src/main/asciidoc/userguide/chapters/locking/Locking.adoc: "The main advantage of `OptimisticLockType.DIRTY` over `OptimisticLockType.ALL` and the default `OptimisticLockType.VERSION` used implicitly along with the `@Version` mapping, is that it allows you to minimize the risk of `OptimisticEntityLockException` across non-overlapping entity property changes." SQL: same folder, extras/locking-optimistic-lock-type-dirty-update-example.sql. Error: hibernate-core/src/main/java/org/hibernate/annotations/OptimisticLocking.java: "If the database reports that zero rows were updated, it is inferred that another transaction has already updated or deleted the row, and the failure of the optimistic lock is reported via an {@link jakarta.persistence.OptimisticLockException}."

#### Hibernate ORM 7.4 (tag 7.4.18): Versionless optimistic locking, @OptimisticLocking(type = OptimisticLockType.ALL)

- **How it works:** No version column. The old values of all columns go into the WHERE clause: UPDATE Person SET city=? WHERE id=? AND city=? AND country=? AND created_on=? AND "name"=?.
- **On by default:** No. Declare it on the entity; the guide says to add @DynamicUpdate.
- **Solves:** Case 1: nothing is lost, but the second writer is rejected, as with a version. Case 2: detected only. Case 3: yes, any change since the read blocks the write.
- **On conflict:** StaleStateException or OptimisticEntityLockException according to the guide; the annotation's own documentation names jakarta.persistence.OptimisticLockException.
- **Cost:** A long WHERE clause and all old values kept in memory. False conflicts between disjoint changes. A value that changed and then changed back is not noticed (inference: only values are compared).
- **Source:** https://raw.githubusercontent.com/hibernate/hibernate-orm/7.4.18/documentation/src/main/asciidoc/userguide/chapters/locking/Locking.adoc: "As you can see, all the columns of the associated database row are used in the `WHERE` clause. If any column has changed after the row was loaded, there won't be any match, and a `StaleStateException` or an `OptimisticEntityLockException` is going to be thrown." SQL: same folder, extras/locking-optimistic-lock-type-all-update-example.sql.

#### Jakarta Persistence 3.2 and Hibernate ORM 7.4 (tag 7.4.18): merge() of a detached entity (one that outlived its session)

- **How it works:** This is the usual form when the work spans two transactions with a gap: load, let the transaction end, change the object, then call session.merge(e) in a new transaction. The current row is selected first, then the state of the detached object is copied onto it. If there is a version, it is checked.
- **On by default:** The version check is on once @Version is declared. Without a version there is no check.
- **Solves:** With @Version: as in the @Version entry. Without it, none: the stale value of the other column is copied over the fresh one and looks like a change, so even @DynamicUpdate would write it back (inference from the quoted copy rule).
- **On conflict:** With a version: OptimisticLockException, at the merge() call or later at flush or commit. Without one: silence.
- **Cost:** An extra SELECT, and a version column if the merge is to be safe.
- **Source:** https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2, section 3.3.7.1: "If X is a detached entity, the state of X is copied onto a pre-existing managed entity instance X' of the same identity or a new managed copy X' of X is created." and "In the absence of Version columns there is no additional version checking done by the persistence provider runtime during the merge operation." Hibernate: https://raw.githubusercontent.com/hibernate/hibernate-orm/7.4.18/documentation/src/main/asciidoc/introduction/Interacting.adoc, section "Controlling state retrieval during merge".

#### Jakarta Persistence 3.2 and Hibernate ORM 7.4 (tag 7.4.18): Pessimistic LockModeType: PESSIMISTIC_READ, PESSIMISTIC_WRITE, PESSIMISTIC_FORCE_INCREMENT

- **How it works:** The row is locked when it is read: session.find(Book.class, isbn, LockMode.PESSIMISTIC_WRITE) sends SELECT ... FOR UPDATE. PESSIMISTIC_READ is a shared lock (for share). PESSIMISTIC_FORCE_INCREMENT locks and also raises the version. NO_WAIT and SKIP_LOCKED variants exist where the database supports them.
- **On by default:** No. Asked for on each read, lock or refresh call, or on a query. It works without a version column.
- **Solves:** All three, but only if read, decision and write sit in one transaction: the second writer waits, then reads the fresh row, so a rule can be applied (case 2) or a status rechecked (case 3). It does not cover the gap, because the lock ends with the transaction.
- **On conflict:** The other writer waits. If the lock cannot be obtained: PessimisticLockException (transaction rolled back) or LockTimeoutException (only the statement rolled back). On a versioned entity already loaded, a failed version check throws OptimisticLockException.
- **Cost:** A held row lock, waiting writers, possible deadlocks and timeouts. Hibernate advises against holding it across a user interaction.
- **Source:** https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2, section 3.5.4.2: "Any such lock must be obtained immediately and retained until transaction T1 completes (commits or rolls back)." and "A lock with LockModeType.PESSIMISTIC_WRITE can be obtained on an entity instance to force serialization among transactions attempting to update the entity data." Hibernate: https://raw.githubusercontent.com/hibernate/hibernate-orm/7.4.18/documentation/src/main/asciidoc/introduction/Tuning.adoc: "Where possible, in a multiuser system, avoid holding a pessimistic lock across a user interaction."

#### Jakarta Persistence 3.2 and Hibernate ORM 7.4 (tag 7.4.18): OPTIMISTIC and OPTIMISTIC_FORCE_INCREMENT lock modes

- **How it works:** They extend the version check to rows that were read but not changed. OPTIMISTIC sends a SELECT at the end of the transaction to check the version again. OPTIMISTIC_FORCE_INCREMENT sends an UPDATE that raises the version even though nothing else changed.
- **On by default:** No. Asked for on each call; needs a @Version attribute to be portable.
- **Solves:** Adds nothing to the three cases, where the row is changed anyway. It is for a decision that depends on another row staying as it was.
- **On conflict:** OptimisticLockException.
- **Cost:** An extra SELECT or UPDATE at the end of the transaction.
- **Source:** https://raw.githubusercontent.com/hibernate/hibernate-orm/7.4.18/documentation/src/main/asciidoc/introduction/Tuning.adoc: "It's never necessary to request an `OPTIMISTIC` lock on a modified entity, since the version number is always verified when a SQL `update` is executed."

#### Hibernate ORM 7.4 (tag 7.4.18) and Jakarta Persistence 3.2: Direct update query with a condition (HQL/JPQL executeUpdate, and 'update versioned')

- **How it works:** One UPDATE is sent without loading the row, with any WHERE clause and the number of affected entities returned: int updatedEntities = session.createMutationQuery("update Person set name = :newName where name = :oldName")...executeUpdate(). The expected old value is part of the WHERE clause. 'update versioned Book set title = :newTitle where ssn = :ssn' also raises the version, so that other optimistic writers notice.
- **On by default:** No. It is a separate call.
- **Solves:** Case 1: yes, it sets only the named columns. Case 2: yes, when the rule can be written in the WHERE clause (inference). Case 3: yes, with the expected status in the WHERE clause: one caller gets 1, the other gets 0 (inference; the PostgreSQL entry shows why). The gap does not matter, as the condition is tested at the moment of writing.
- **On conflict:** The returned count is 0. No exception; the caller must check.
- **Cost:** It bypasses optimistic lock checks and, unless 'versioned' is used, leaves the version unchanged. Loaded entities are not updated and can be stale.
- **Source:** https://raw.githubusercontent.com/hibernate/hibernate-orm/7.4.18/documentation/src/main/asciidoc/querylanguage/Concepts.adoc, lines 272-314: "The integer value returned by `executeUpdate()` indicates the number of entity instances affected by the operation." and "An `update` statement, by default, does not affect the column mapped by the `@Version` attribute of the affected entities." Spec section 4.11: "Bulk update maps directly to a database update operation, bypassing optimistic locking checks. Portable applications must manually update the value of the version column, if desired, and/or manually validate the value of the version column."

#### SQLAlchemy ORM 2.0.59 (released December 4, 2026): Unit of work with changed-column UPDATE

- **How it works:** The Session tracks each attribute that is set on a loaded object. On flush it sends only the attributes whose value differs from the loaded one. sandy.fullname = "Sandy Squirrel" gives: UPDATE user_account SET fullname=? WHERE user_account.id = ?. The WHERE clause holds only the primary key.
- **On by default:** Yes. This is what happens in case 1 by default.
- **Solves:** Case 1: yes, by default, when the loaded object is edited. Cases 2 and 3: no, nothing is compared, so the last write wins.
- **On conflict:** Silence, except when the row is gone: an UPDATE that matches fewer rows than expected raises StaleDataError even without a version column.
- **Cost:** No extra column. Session.merge() of an object from outside copies the state of each attribute onto the session's object, so a stale copy can put old values back (inference from the merge() text).
- **Source:** https://docs.sqlalchemy.org/en/20/tutorial/orm_data_manipulation.html: "If we alter the attributes of this object, the Session tracks this change", with the SQL shown. Source: https://raw.githubusercontent.com/sqlalchemy/sqlalchemy/rel_2_0_59/lib/sqlalchemy/orm/persistence.py, _collect_update_commands, lines 480-502: a column is added only if its value is not equal to state.committed_state; row count check at lines 947-953. Merge: https://docs.sqlalchemy.org/en/20/orm/session_api.html: "The state of each attribute on the source instance is then copied to the target instance."

#### SQLAlchemy ORM 2.0.59: version_id_col with StaleDataError

- **How it works:** One column is named as the version in the mapper options: __mapper_args__ = {"version_id_col": version_id}. Every UPDATE then checks and raises it: UPDATE user SET version_id=:version_id, name=:name WHERE user.id = :user_id AND user.version_id = :user_version_id. The value can be a counter, a GUID (version_id_generator), or one the database makes, such as PostgreSQL's hidden xmin column.
- **On by default:** No. Declare version_id_col for each mapped class.
- **Solves:** Case 1: nothing is lost, but the second writer is rejected although the columns differ. With version_id_generator set to False, the application chooses when the version changes. Case 2: detected only; the application applies the rule on retry. Case 3: yes. It also catches staleness across transactions, so it fits the gap if the object, or its version, is kept from the first read.
- **On conflict:** sqlalchemy.orm.exc.StaleDataError at flush.
- **Cost:** An extra NOT NULL column (none with xmin). The application writes the retry. It applies only to flush, not to multi-row update() statements. Database-made versions need RETURNING or an extra SELECT. Some drivers do not report row counts; then SQLAlchemy only warns that versioning cannot be verified.
- **Source:** https://docs.sqlalchemy.org/en/20/orm/versioning.html (page shows release 2.0.59): "If zero rows match, that indicates our version of the data is stale, and a StaleDataError is raised." and "Because the versioning feature relies upon comparison of the in memory record of an object, the feature only applies to the Session.flush() process, where the ORM flushes individual in-memory rows to the database." Also: "though it still can be used for cross-transaction staleness detection."

#### SQLAlchemy 2.0.59: with_for_update()

- **How it works:** Adds a lock clause to a SELECT: select(table).with_for_update(nowait=True) gives SELECT table.a, table.b FROM table FOR UPDATE NOWAIT. Options: read (FOR SHARE), skip_locked, key_share (FOR NO KEY UPDATE), of. The docs advise adding populate_existing(), so that objects already in memory take the freshly read values.
- **On by default:** No. Asked for on each query; Session.get() and refresh() take a with_for_update argument too.
- **Solves:** All three, if read, decision and write are in one transaction (inference from FOR UPDATE semantics). It does not cover the gap.
- **On conflict:** The second reader waits. With NOWAIT the database raises an error; with SKIP LOCKED the locked row is left out.
- **Cost:** A held row lock. Without populate_existing(), an object already in the session may keep its old values, so the decision could rest on stale data (inference from the note). Not officially supported together with eager loading of relationships.
- **Source:** https://docs.sqlalchemy.org/en/20/core/selectable.html, Select.with_for_update: "When called with no arguments, the statement will render with the suffix FOR UPDATE." https://docs.sqlalchemy.org/en/20/orm/queryguide/query.html: "It is generally a good idea to combine the use of the Query.populate_existing() method when using the Query.with_for_update() method. The purpose of Query.populate_existing() is to force all the data read from the SELECT to be populated into the ORM objects returned, even if these objects are already in the identity map."

#### SQLAlchemy ORM 2.0.59: update() with custom WHERE criteria, and result.rowcount or RETURNING

- **How it works:** One UPDATE is sent with the WHERE clause as written: update(User).where(User.name == "squidward").values(fullname="Squidward Tentacles") gives UPDATE user_account SET fullname=? WHERE user_account.name = ?. The caller reads the number of matched rows, or adds .returning(User) to get the changed rows back.
- **On by default:** No. A separate statement run with session.execute().
- **Solves:** Case 1: yes, it sets only the named columns. Case 2: yes, if the rule can be written in the WHERE clause (inference). Case 3: yes, with the expected status in the WHERE clause (inference). The gap does not matter.
- **On conflict:** rowcount 0, or no rows from RETURNING. No exception.
- **Cost:** Bypasses the unit of work and version checking. rowcount is not always available together with RETURNING, or with some drivers.
- **Source:** https://docs.sqlalchemy.org/en/20/orm/queryguide/dml.html: "The ORM-enabled UPDATE and DELETE features bypass ORM unit of work automation in favor of being able to emit a single UPDATE or DELETE statement that matches multiple rows at once without complexity." Row count: https://raw.githubusercontent.com/sqlalchemy/sqlalchemy/rel_2_0_59/doc/build/tutorial/data_update.rst, line 300: "The value returned is the number of rows **matched** by the WHERE clause of the statement. It does not matter if the row were actually modified or not."

#### SQLAlchemy ORM 2.0.59: SQL expression assigned to an attribute

- **How it works:** Instead of a value computed in memory, an expression is assigned, and the database computes it from the current row: someobject.value = SomeClass.value + 1 gives UPDATE some_table SET value=value+1.
- **On by default:** No. It is a way of writing the assignment.
- **Solves:** A form of case 2 where both writers add to one value, such as a counter. It does not help when one text must win over another, nor in case 3.
- **On conflict:** No conflict arises; both additions are kept.
- **Cost:** The attribute is expired after the flush and is read again on next access.
- **Source:** https://docs.sqlalchemy.org/en/20/orm/persistence_techniques.html (text read at https://raw.githubusercontent.com/sqlalchemy/sqlalchemy/rel_2_0_59/doc/build/orm/persistence_techniques.rst): "This feature allows the value of a database column to be set to a SQL expression instead of a literal value. It's especially useful for atomic updates, calling stored procedures, etc."

#### Entity Framework Core (EntityFramework.Docs, main branch, read 2026-12-24; newest release seen v10.0.16): Change tracking at the property level

- **How it works:** The context keeps the original value of each property of a queried entity. SaveChanges sends only the changed ones: UPDATE "Blogs" SET "Name" = @p0 WHERE "Id" = @p1. The WHERE clause holds only the key.
- **On by default:** Yes, for entities loaded by a tracking query. This is what happens in case 1 by default.
- **Solves:** Case 1: yes, by default, when the queried entity is edited in the same context. Not when a detached object is passed to context.Update(): the debug output shows its non-key properties marked Modified, so all of them are written. Cases 2 and 3: no.
- **On conflict:** Silence, last write wins. An ASP.NET Core tutorial calls this 'Client Wins' or 'Last in Wins'.
- **Cost:** No extra column. The original values must stay in memory from read to write; the ASP.NET Core tutorial calls column-level tracking 'generally not practical in a web app' for that reason.
- **Source:** https://raw.githubusercontent.com/dotnet/EntityFramework.Docs/main/entity-framework/core/change-tracking/index.md, line 53: "EF Core tracks changes at the property level. For example, if only a single property value is modified, then a database update will change only that value." Update(): core/change-tracking/explicit-tracking.md in the same repository, "entities are put into the `Modified` instead of the `Unchanged` state", with the output "Name: '.NET Blog' Modified". Tutorial: https://raw.githubusercontent.com/dotnet/AspNetCore.Docs/main/aspnetcore/data/ef-rp/concurrency.md (dated 01/29/2025): "Can't avoid data loss if competing changes are made to the same property."

#### Entity Framework Core (docs page dated 10/19/2022, main branch read 2026-12-24): Row version as concurrency token ([Timestamp] / IsRowVersion, or an application-managed GUID)

- **How it works:** A property is marked as a concurrency token. Its originally read value goes into the WHERE clause: UPDATE [People] SET [FirstName] = @p0 WHERE [PersonId] = @p1 AND [Version] = @p2. On SQL Server, rowversion changes by itself on every update. On PostgreSQL the Npgsql provider maps such a property to the hidden xmin column. An application-managed token must be assigned by the code on each write.
- **On by default:** No. Declare [Timestamp], IsRowVersion(), [ConcurrencyCheck] or IsConcurrencyToken().
- **Solves:** Case 1: nothing is lost, but the second writer is rejected although the columns differ; with an application-managed token the code can leave the token unchanged for unimportant columns. Case 2: detected only. Case 3: yes. It needs no transaction across the gap.
- **On conflict:** DbUpdateConcurrencyException from SaveChanges.
- **Cost:** An extra column (none with xmin), and handling of the exception in the application. The docs compare it with a stricter isolation level, which needs a transaction spanning read and write and so 'should be avoided in most cases' when a long wait lies between them.
- **Source:** https://raw.githubusercontent.com/dotnet/EntityFramework.Docs/main/entity-framework/core/saving/concurrency.md: "However, if a concurrent update occurred, the UPDATE fails to find any matching rows and reports that zero were affected. As a result, EF Core's SaveChanges throws a DbUpdateConcurrencyException, which the application must catch and handle appropriately." (link markup removed from the two names). xmin: https://www.npgsql.org/efcore/modeling/concurrency.html: "Since this value automatically gets updated every time the row is changed, it is ideal for use as a concurrency token."

#### Entity Framework Core (docs main branch, read 2026-12-24): Ordinary column as concurrency token ([ConcurrencyCheck] / IsConcurrencyToken on a business column)

- **How it works:** The same mechanism, but the token is a normal column, for example a name. EF compares the value read at the start with the value in the database at each update. In the docs' sample FirstName and LastName are tokens, and a change of PhoneNumber fails because another writer changed FirstName.
- **On by default:** No. Declare it for each property.
- **Solves:** Case 1: yes, if neither changed column is a token; if one of them is, the other writer is rejected, as in the sample. Case 2: detected when the contested column is a token; the rule is still the application's. Case 3: yes when the status is a token, because the original status is then in the WHERE clause (inference; the docs show no status example).
- **On conflict:** DbUpdateConcurrencyException.
- **Cost:** No extra column. A token is checked on every update of the row, not only when that column changes. A value that changed and changed back is not noticed (inference).
- **Source:** https://raw.githubusercontent.com/dotnet/EntityFramework.Docs/main/entity-framework/core/saving/concurrency.md: "Then, when an update or delete operation is performed during SaveChanges, the value of the concurrency token on the database is compared against the original value read by EF Core." (link markup removed) and "In the following example, `Person.FirstName` and `Person.LastName` are set up as concurrency tokens." Sample: https://raw.githubusercontent.com/dotnet/EntityFramework.Docs/main/samples/core/Saving/Concurrency/ConflictResolutionSample.cs

#### Entity Framework Core (docs main branch) and Entity Framework 6 (docs page dated 10/23/2016): Resolving DbUpdateConcurrencyException: database wins, client wins, merge

- **How it works:** The exception lists the failed entries, each with three sets of values: current (what the caller wanted), original (as read) and database (as it is now). Database wins: entry.Reload(), dropping the caller's change. Client wins: entry.OriginalValues.SetValues(entry.GetDatabaseValues()), then save again. Merge: choose value by value, refresh the originals, and loop until the save succeeds.
- **On by default:** No. The application writes the catch block and the loop; the tool chooses nothing.
- **Solves:** This is where the business rule of case 2 is applied: the code sees all three values and decides who wins. For case 1 a merge can keep both changes. For case 3 the code can see that the status has moved and stop. It needs a concurrency token first.
- **On conflict:** The exception is caught, and either the save is retried or the change is dropped.
- **Cost:** An extra read for each conflict and a retry loop. A loop with 'client wins' overwrites the other writer's change on purpose.
- **Source:** https://raw.githubusercontent.com/dotnet/EntityFramework.Docs/main/entity-framework/core/saving/concurrency.md: "Refresh the original values of the concurrency token to reflect the current values in the database." and "Retry the process until no conflicts occur." The names 'database wins' and 'client wins' are on the EF6 page, not the EF Core one: https://raw.githubusercontent.com/dotnet/EntityFramework.Docs/main/entity-framework/ef6/saving/concurrency.md: "The example above that uses Reload is sometimes called database wins or store wins because the values in the entity are overwritten by values from the database."

#### Entity Framework Core (docs main branch, read 2026-12-24): ExecuteUpdate with a Where condition and the affected-row count

- **How it works:** One UPDATE is sent at once, without loading the entity: context.Blogs.Where(b => b.Id == id && b.ConcurrencyToken == concurrencyToken).ExecuteUpdateAsync(...). It returns the number of affected rows, and the docs' example throws if that is 0. A new value may be computed from the current one: SetProperty(b => b.Rating, b => b.Rating + 1).
- **On by default:** No. A separate call.
- **Solves:** Case 1: yes, it sets only the named columns. Case 2: yes, if the rule can be written in Where (inference). Case 3: yes, with the expected status in Where (inference). The gap does not matter.
- **On conflict:** Returns 0. No exception unless the caller throws one.
- **Cost:** No automatic concurrency control. The change tracker is not told, so a later SaveChanges in the same context can overwrite the result. Relational databases only.
- **Source:** https://raw.githubusercontent.com/dotnet/EntityFramework.Docs/main/entity-framework/core/saving/execute-insert-update-delete.md: "Since `ExecuteUpdate` and `ExecuteDelete` do not interact with the change tracker, they cannot automatically apply concurrency control. However, both these methods do return the number of rows that were affected by the operation; this can come particularly handy for implementing concurrency control yourself"

#### Doctrine ORM 3.8.0 (released 2026-11-14): Unit of work with changed-field UPDATE, and change tracking policies

- **How it works:** A copy of each loaded object is kept in the UnitOfWork. On flush the objects are compared with their copies, property by property, and only changed fields go into the UPDATE. The policy decides which objects are compared: Deferred Implicit compares all loaded ones; Deferred Explicit compares only those passed to persist(). Both compare in the same way.
- **On by default:** Yes; Deferred Implicit is the default policy. This is what happens in case 1 by default.
- **Solves:** Case 1: yes, by default. Cases 2 and 3: no, the WHERE clause holds only the identifier.
- **On conflict:** Silence. In the source, a result of zero rows is checked only for versioned entities.
- **Cost:** No extra column. All loaded objects are compared at each flush.
- **Source:** https://raw.githubusercontent.com/doctrine/orm/3.8.0/docs/en/reference/unitofwork.rst, lines 117-121: "If changes are detected then the object is queued for a SQL UPDATE operation. Only the fields that actually changed are updated." https://raw.githubusercontent.com/doctrine/orm/3.8.0/docs/en/reference/change-tracking-policies.rst: "The deferred implicit policy is the default change tracking policy and the most convenient one." Source: https://raw.githubusercontent.com/doctrine/orm/3.8.0/src/Persisters/Entity/BasicEntityPersister.php, line 509: if ($versioned && ! $result).

#### Doctrine ORM 3.8.0: #[Version] field with OptimisticLockException, and an expected version on find() or lock()

- **How it works:** An integer or datetime field is marked as the version. The UPDATE adds 'version = version + 1' to SET and the read version to WHERE. For work across two requests, the version seen first is passed back: $em->find('User', $id, LockMode::OPTIMISTIC, $expectedVersion), which fails at once if the row has moved on.
- **On by default:** No. Declare #[Version] on a field. The expected version must be carried and passed by the application.
- **Solves:** Case 1: nothing is lost, but the second writer is rejected. Case 2: detected only. Case 3: yes. It covers the gap only if the original version is kept: the docs warn that reading the row again before writing, without comparing with the first version, can still lose updates.
- **On conflict:** OptimisticLockException at flush, find or lock; at flush the transaction is rolled back.
- **Cost:** An extra column with a database default, the version carried across the gap, and a retry written by the application. The docs prefer numbers, because two timestamps can coincide.
- **Source:** https://raw.githubusercontent.com/doctrine/orm/3.8.0/docs/en/reference/transactions-and-concurrency.rst: "When a version conflict is encountered during ``EntityManager#flush()``, an ``OptimisticLockException`` is thrown and the active transaction rolled back (or marked for rollback)." and "Otherwise you cannot verify the version is still the one being originally read from the database when Alice performed her GET request for the blog post. If this happens you might see lost updates you wanted to prevent with Optimistic Locking." SQL: src/Persisters/Entity/BasicEntityPersister.php, updateTable, lines 480-510.

#### Doctrine ORM 3.8.0: Pessimistic locking (LockMode::PESSIMISTIC_WRITE, PESSIMISTIC_READ)

- **How it works:** A row lock taken by the database, asked for in find(), lock(), refresh() or Query::setLockMode(). No mapping is needed.
- **On by default:** No. Asked for on each call, and an explicit transaction must be open.
- **Solves:** All three, inside one transaction (inference from the row lock). It does not cover the gap; the docs say a database transaction should not span user think time.
- **On conflict:** The other writer waits in the database. Doctrine throws if no transaction is running.
- **Cost:** A held row lock and an open transaction.
- **Source:** https://raw.githubusercontent.com/doctrine/orm/3.8.0/docs/en/reference/transactions-and-concurrency.rst: "Doctrine ORM will throw an Exception if you attempt to acquire an pessimistic lock and no transaction is running." and "Pessimistic Write (``Doctrine\DBAL\LockMode::PESSIMISTIC_WRITE``), locks the underlying database rows for concurrent Read and Write Operations."

#### Doctrine ORM 3.8.0: DQL UPDATE with a WHERE condition

- **How it works:** One UPDATE is sent without loading objects: UPDATE MyProject\Model\User u SET u.password = 'new' WHERE u.id IN (1, 2, 3). In the docs' example the count comes back from $numUpdated = $q->execute().
- **On by default:** No. A separate query.
- **Solves:** Case 1: yes, it sets only the named columns. Case 2: yes, if the rule can be written in WHERE (inference). Case 3: yes, with the expected status in WHERE (inference). The gap does not matter.
- **On conflict:** A count of 0. No exception.
- **Cost:** Bypasses locking and does not raise the version, so optimistic writers elsewhere do not notice the change. Loaded objects stay stale.
- **Source:** https://raw.githubusercontent.com/doctrine/orm/3.8.0/docs/en/reference/dql-doctrine-query-language.rst, lines 777-783: "DQL UPDATE statements are ported directly into a Database UPDATE statement and therefore bypass any locking scheme, events and do not increment the version column." Count: https://raw.githubusercontent.com/doctrine/orm/3.8.0/docs/en/reference/batch-processing.rst

#### PostgreSQL 19 documentation (outside the family; explains why the conditional UPDATEs above work): WHERE clause tested again after a wait, at the Read Committed isolation level

- **How it works:** If two UPDATEs reach the same row, the second waits for the first. After the first commits, the second tests its WHERE clause again on the new version of the row. A version or status condition that no longer holds then matches nothing, which is the zero rows the four tools count.
- **On by default:** It applies in Read Committed mode. That this mode is PostgreSQL's default was not quoted here.
- **Solves:** It is the base for case 3, and for the version checks, on PostgreSQL. With no condition besides the key, the second UPDATE simply goes ahead.
- **On conflict:** Zero rows updated.
- **Cost:** The second writer waits until the first commits or rolls back.
- **Source:** https://www.postgresql.org/docs/current/transaction-iso.html: "The search condition of the command (the WHERE clause) is re-evaluated to see if the updated version of the row still matches the search condition. If so, the second updater proceeds with its operation using the updated version of the row."

Unverified in this family:

- The rendered Hibernate documentation site (docs.hibernate.org, also reached by redirect from docs.jboss.org) answered HTTP 526 on 2026-12-24. All Hibernate quotes come from the documentation and Java sources of the official repository at tag 7.4.18.
- Nothing was run: no tool was installed and no database was used. Every statement marked 'inference' is a conclusion from quoted text, SQL or source code, not an observed run.
- The Hibernate 7.4 guide tells users of OptimisticLockType.DIRTY to add @SelectBeforeUpdate for detached entities. That annotation's file was not found (HTTP 404) at org/hibernate/annotations/SelectBeforeUpdate.java in tag 7.4.18, so the advice may be out of date. How DIRTY behaves with merge() of a stale detached object was not confirmed.
- Hibernate names the error differently in different places: StaleStateException or OptimisticEntityLockException in the user guide, OptimisticLockException in the annotation's documentation and the introduction. Which one a caller receives through each API was not checked.
- The EF Core pages were read from the main branch of the docs repository, not pinned to one EF Core release. The EF Core concurrency page is dated 10/19/2022. The terms 'database wins' and 'client wins' were found on the EF6 page; the ASP.NET Core tutorial says 'Client Wins' and 'Store Wins'; the EF Core page speaks only of merging and retrying.
- EF Core documentation for SELECT ... FOR UPDATE was not looked for, so the summary's statement that all four tools can take a row lock is confirmed only for Hibernate / Jakarta Persistence, SQLAlchemy and Doctrine. For EF Core only the isolation-level section of the concurrency page was read.
- What EF Core does when an UPDATE without a concurrency token matches zero rows (for example, because the row was deleted) was not confirmed.
- No page of the four tools showed a life-cycle status (queued, started, completed) as an example. The case 3 verdicts apply the documented mechanism to that case.
- The solves verdicts for Doctrine and SQLAlchemy pessimistic locks rest on general row-lock semantics; neither page describes the three cases.

### Family: Changeset libraries and the TypeScript tools: Ecto 3.15.0, Prisma ORM 8 and 7, TypeORM 1.x, MikroORM 7.2, Drizzle 1.0.0-rc.6 and Effect 4.2.1 (the last two read in the vendored copies)

Case 1, by default. Ecto and MikroORM remember the values they read and write only the fields the caller changed, so two writers of different columns do not hurt each other. Prisma and Drizzle track nothing: the UPDATE names exactly the columns the caller passes, so case 1 is safe when the caller passes only its own column and broken when it passes the whole stale row. TypeORM's save() reads the row again and compares it with the object it was given; a partial object is safe, but a full stale object differs in the other writer's column too, so the old value goes back. Effect's SqlModel repository is the riskiest: its update() takes the model's update variant with every field in it and writes every column except the id.
Case 2 is not solved by default in any of the six. A version check only tells the later writer that it lost; which writer must win is a rule the caller writes, as a condition in the WHERE or as code after the conflict.
Case 3 is solved in all six by one conditional update (WHERE id AND status = 'queued') plus a look at the number of rows changed. Ecto, MikroORM, Prisma, TypeORM and Drizzle all return a count or the changed rows; in Effect the caller writes that SQL by hand.
A built-in version check on write exists only in Ecto (optimistic_lock) and MikroORM (version property), and both must be declared. TypeORM has a version column, but its check happens on a read; save() does not put the version in the WHERE. Prisma documents a hand-made version column, and Drizzle and Effect offer nothing for versions.
Row locks are offered by Ecto, Prisma 8 (PostgreSQL only), TypeORM, MikroORM and Drizzle's core select. Drizzle's relational query has no lock option, and Effect has no lock helper, only SQL text. A lock lives only as long as its transaction, so it does not cover a gap of seconds that sits outside one.
Effect's Differ is only an interface: it describes computing a patch between two values, combining patches and applying one. Its JsonPatch computes an ordered list of add, remove and replace operations between two JSON values, and applies such a list to a value without mutating it. Neither module writes to a database.

#### Ecto 3.15.0 (Elixir): Changeset: Repo.update sends only the changes

- **How it works:** A changeset holds the row as it was read plus a separate map of changes. Repo.update builds UPDATE posts SET <changed fields> WHERE id = $n. Example: post = Ecto.Changeset.change(post, title: "New title"); MyRepo.update(post). A field set to the value it already had is dropped from the changes, and an empty change set sends no SQL.
- **On by default:** Yes. A changeset is the only way to call Repo.update.
- **Solves:** Case 1: yes, by default; the other column is not in the SET. Case 2: no; the WHERE holds only the primary key, so the last write wins. Case 3: no, for the same reason.
- **On conflict:** Silence: the last writer of the same column wins. Only a missing row is reported, as Ecto.StaleEntryError. A subtle point that follows from the rule: if a user sets a title to the value already read, no change is recorded and nothing is written.
- **Cost:** No extra column and no extra read at write time. The row read earlier must be kept to compute the changes. Two columns that must agree with each other can still end up in a mix that neither writer saw.
- **Source:** https://hexdocs.pm/ecto/Ecto.Repo.html (redirects to ecto.hexdocs.pm), v3.15.0, update/2: "A changeset is required as it is the only mechanism for tracking dirty changes. Only the fields present in the changes part of the changeset are sent to the database. Any other, in-memory changes done to the schema are ignored." and "By default, if there are no changes in the changeset, update/2 is a no-op." https://hexdocs.pm/ecto/Ecto.Changeset.html put_change/3: "If the change has the same value as in the changeset data, no changes are added (and any existing changes are removed)." UPDATE text: ecto_sql v3.15.0 lib/ecto/adapters/postgres/connection.ex, def update, lines 347-370.

#### Ecto 3.15.0 (Elixir): Ecto.Changeset.optimistic_lock/3 and Ecto.StaleEntryError

- **How it works:** The table gets a version column. optimistic_lock(changeset, :lock_version) adds the version that was read to the filters of the update and puts the next version in the changes. The SQL becomes UPDATE posts SET title = $1, lock_version = $2 WHERE id = $3 AND lock_version = $4. Zero changed rows means the row moved on since it was read. The version type can be anything, for example a UUID, through the third argument.
- **On by default:** No. Declare the column and the schema field, and call optimistic_lock in the changeset function. A writer that does not call it neither checks the version nor raises it.
- **Solves:** Case 1: loses no data, but refuses the second writer although the columns differ, so it is stricter than needed. Case 2: detects that the row changed; it does not know who must win, so the caller decides after the error. Case 3: yes; only one of two workers holding the same version succeeds. It works over the long gap, because the version is carried in memory and no transaction stays open.
- **On conflict:** The exception Ecto.StaleEntryError. With the option :stale_error_field it becomes an error on the changeset ({:error, changeset}); with :allow_stale it is ignored.
- **Cost:** An extra column. The caller writes the re-read and retry. A nil version is not used as a filter: Ecto only logs a warning. Work done in the gap may be thrown away on a conflict.
- **Source:** https://hexdocs.pm/ecto/Ecto.Changeset.html#optimistic_lock/3, v3.15.0: "Optimistic locking works by keeping a \"version\" counter for each record; this counter gets incremented each time a modification is made to a record." and "When a conflict happens (a record which has been previously fetched is being updated, but that same record has been modified since it was fetched), an Ecto.StaleEntryError exception is raised." Code: ecto v3.15.0 lib/ecto/changeset.ex:3647-3668 (put_in(changeset.filters[field], current)); lib/ecto/repo/schema.ex:1113-1130; ecto_sql v3.15.0 lib/ecto/adapters/sql.ex:1201-1202 (num_rows: 0 gives {:error, :stale}). Options :stale_error_field and :allow_stale: the Ecto.Repo page, update/2.

#### Ecto 3.15.0 (Elixir): Repo.update_all with a where, and its returned count

- **How it works:** One UPDATE runs over a query, with no read first: from(p in Post, where: p.id == ^id and p.status == "queued") |> Repo.update_all(set: [status: "started"]). The WHERE states what must still be true. The call returns {count, rows}; count 1 means this caller made the move, 0 means someone else did. (The status example is mine, built from the documented form; the page's own examples filter on p.id.)
- **On by default:** No. It is a separate call; the caller writes the condition and must look at the count.
- **Solves:** Case 1: yes, only the fields in set: are written. Case 2: yes, if a column records who set the value, because the rule can then stand in the WHERE. Case 3: yes. The long gap does not matter, because the condition is checked at write time.
- **On conflict:** A count of 0, not an error. A caller that ignores the count loses the write silently.
- **Cost:** No extra column for case 3; case 2 needs a column that records the source of the value. updated_at is not set automatically.
- **Source:** https://hexdocs.pm/ecto/Ecto.Repo.html, v3.15.0, update_all/3: "It returns a tuple containing the number of entries and any returned result as second element. The second element is nil by default unless a select is supplied in the update query." and "Keep in mind this update_all will not update autogenerated fields like the updated_at columns."

#### Ecto 3.15.0 (Elixir): lock in a query (pessimistic row lock)

- **How it works:** The query carries the database's own locking text: from(u in User, where: u.id == ^current_user, lock: "FOR SHARE NOWAIT"), or "FOR UPDATE". Inside Repo.transact the read, the decision and the write then run while other writers of that row wait.
- **On by default:** No. It is written in each query.
- **Solves:** Cases 1, 2 and 3, if every writer reads under the lock and writes in the same transaction. It does not cover the long gap: a lock ends with its transaction. It can guard a short second read just before the write.
- **On conflict:** The other transaction waits; with NOWAIT the database raises an error.
- **Cost:** A held lock and a held connection. The lock text belongs to one database.
- **Source:** https://hexdocs.pm/ecto/Ecto.Query.html#lock/3, v3.15.0: "Provides support for row-level pessimistic locking using SELECT ... FOR UPDATE or other, database-specific, locking clauses." and "Ecto also supports optimistic locking but not through queries."

#### Prisma ORM 8 (docs read 2026-12-24; latest release v8.0.1, 2026-12-22): updateFirst / updateAll / updateAndCount with a where

- **How it works:** The caller passes only the fields to change: db.orm.public.User.where({ email }).updateFirst({ name: "Jane Doe" }). Any field may stand in where, so a status or a version can be part of the condition: .where({ id, state: 'queued' }).updateAndCount({ state: 'running' }). A value can also be computed in the database from the row's current value, for example views: fns.add(p.views, 1). No page I read describes a step that compares the row with an earlier copy.
- **On by default:** Naming only the fields to change: that is the shape of the call. The guarding condition is not; the caller writes it.
- **Solves:** Case 1: safe by default as long as the caller passes only its own field; if it spreads the whole stale row into the call, the other column goes back. Case 2: only through a condition the caller writes. Case 3: yes, with the old status in the where.
- **On conflict:** No error: updateFirst returns null, updateAndCount returns 0.
- **Cost:** The caller must check for null or 0. On PostgreSQL the count covers every matched row, also one that already held the new value.
- **Source:** https://www.prisma.io/docs/orm/fundamentals/writing-data: "Use .where(...) to pick the record, then .updateFirst(...) with the fields to change, which updates one matching record and returns it" and "When nothing matches the filter, .updateFirst(...) returns null rather than throwing." https://www.prisma.io/docs/orm/reference/orm-client#updateandcount: "Update every matching row and return the count." and "On MongoDB the count leaves out documents that already held the new values. On PostgreSQL it counts every matched row."

#### Prisma ORM 7 (the v7 docs, read 2026-12-24): Optimistic concurrency control with a hand-made version field

- **How it works:** The model gets version Int. The caller reads the row, then runs updateMany({ where: { id, version: seen.version }, data: { claimedBy, version: { increment: 1 } } }) and checks count. The single-record update accepts the same extra filter: update({ where: { id: user.id, version: user.version }, data: { city: "Berlin", version: { increment: 1 } } }). Nothing in Prisma raises or checks the field by itself.
- **On by default:** No. The docs call it building your own. The feature request for a built-in one, prisma/orm issue 4988, is closed.
- **Solves:** Case 1: loses nothing, but refuses the second writer needlessly. Case 2: detects the change; the winner is chosen in the caller's code. Case 3: yes. It fits the long gap, because no transaction stays open.
- **On conflict:** updateMany: count is 0, no error. update: PrismaClientKnownRequestError with code P2025, documented as thrown when the record to update does not exist; that a version mismatch gives the same code is my reading, not a quoted statement.
- **Cost:** An extra column, and every writer must remember both the check and the increment; one that forgets them breaks the guard for all. The caller writes the retry.
- **Source:** https://www.prisma.io/docs/orm/v7/prisma-client/queries/transactions#optimistic-concurrency-control: "use a concurrency token (a timestamp or version field) to detect changes to a record" and "This section describes how to build your own optimistic concurrency control." https://www.prisma.io/docs/orm/v7/reference/prisma-client-reference: "The database only executes these updates if the value in version is the same as the value when it did the initial read." In the Prisma 8 pages I read, a search for "optimistic" and "@version" found nothing.

#### Prisma ORM 8 and 7: Interactive transaction with an isolation level and a retry

- **How it works:** Prisma 8: db.transaction(async (tx) => { read; write }, { isolationLevel: IsolationLevel.Serializable }). Prisma 7: prisma.$transaction(async (tx) => ..., { isolationLevel }). At a high level the database aborts one of two conflicting transactions, and the caller runs it again.
- **On by default:** No. Without a level the database default applies, READ COMMITTED on PostgreSQL. Prisma does not retry.
- **Solves:** Cases 1, 2 and 3, when both the read and the write are inside the transaction. It does not help when the read happened before a long gap outside it. In case 2 the retry must still apply the business rule.
- **On conflict:** Prisma 8: an error carrying sqlState 40001 (serialization failure) or 40P01 (deadlock), or RUNTIME.TRANSACTION_COMMIT_FAILED with the database error as its cause. Prisma 7: code P2034.
- **Cost:** A retry loop the caller writes. A transaction open over a slow call holds a connection; the v7 docs advise against network requests inside one.
- **Source:** https://www.prisma.io/docs/orm/fundamentals/transactions (v8): "Without an isolation level, a transaction runs at the database's default, READ COMMITTED on PostgreSQL." and "Prisma ORM does not retry write conflicts for you, so write the retry yourself around the db.transaction(...) call". The v7 transactions page: "Try to avoid performing network requests and executing slow queries inside your transaction functions." and "When a transaction fails due to a write conflict or deadlock, Prisma Client returns a P2034 error."

#### Prisma ORM 8: Row locking: forUpdate(), forNoKeyUpdate(), forShare(), forKeyShare()

- **How it works:** Inside a transaction: tx.orm.public.Job.where({ state: 'queued' }).orderBy(...).forUpdate({ skipLocked: true }).first(), then an updateFirst by id. The ORM adds FOR UPDATE OF "job"; the SQL builder has the same methods. The options are nowait and skipLocked.
- **On by default:** No. Each method exists only when the contract (the schema file) requires the matching capability, and only on PostgreSQL.
- **Solves:** Case 3: yes; the docs' own example is several workers claiming queued jobs. Cases 1 and 2: yes, if every writer reads under the lock. Not the long gap: the lock ends with the transaction.
- **On conflict:** The other transaction waits; with nowait it fails at once; with skipLocked it does not see the row.
- **Cost:** A held lock and an open transaction. A lock cannot be combined with include, groupBy, distinct or a write method (error ORM.LOCK_INCOMPATIBLE).
- **Source:** https://www.prisma.io/docs/orm/reference/orm-client#row-locking: "Lock the rows a read selects until the transaction ends." and "PostgreSQL only. Each method exists only when the contract requires its capability". https://www.prisma.io/docs/orm/reference/sql-query-builder#row-locking: "SQLite has no row locks, so the methods do not exist on a SQLite builder. MySQL does not support row locks yet." In Prisma 7, a search of the transactions page, the client reference and the raw-query page for "for update" found nothing.

#### TypeORM 1.x docs (the site says Version 1.x); source at tag 1.1.4: save(): re-read the row, write the columns that differ

- **How it works:** save(entity) first loads the row by id, then compares each defined property of the entity with that fresh row, and puts the differing columns in UPDATE ... SET ... WHERE id. The comparison is with the row as it is now, not with the values the caller read earlier. Undefined properties are skipped, so save({ id: 1, title: "x" }) writes only the title. A full entity read ten seconds ago also differs in the column someone else has changed since, so its old value is written back.
- **On by default:** Yes, this is what save() does.
- **Solves:** Case 1: no for a full stale entity (the exact bug), yes for a partial object with the id and one field. Case 2: no. Case 3: no; the WHERE holds only the id.
- **On conflict:** Silence.
- **Cost:** An extra SELECT on each save. The read and the write share a transaction by default, but the read takes no lock.
- **Source:** https://typeorm.io/docs/working-with-entity-manager/repository-api/: "If the entity already exist in the database, it is updated." and "Also supports partial updating since all undefined properties are skipped." Source, tag 1.1.4: packages/typeorm/src/persistence/SubjectDatabaseEntityLoader.ts ("load database entities for all given ids"); SubjectChangedColumnsComputer.ts, computeDiffColumns (compares entityValue with databaseValue); SubjectExecutor.ts:583-597 (update ... whereEntity(subject.identifier)). The stale-write result is my reading of this code; I did not run it.

#### TypeORM 1.x docs; source at tag 1.1.4: update(criteria, partial) with a condition

- **How it works:** One UPDATE with no read: repository.update({ id: 1, status: "queued" }, { status: "started" }) gives UPDATE ... SET status = 'started' WHERE id = 1 AND status = 'queued'. The result object holds affected, the number of changed rows. (The status example is mine; the docs show update({ age: 18 }, { category: "ADULT" }).)
- **On by default:** No. It is a separate method; the caller adds the condition.
- **Solves:** Case 1: yes, only the given fields are set. Case 2: yes, if a column can carry the rule. Case 3: yes.
- **On conflict:** affected is 0, no error.
- **Cost:** The caller must check affected, and the source warns that not every driver fills it.
- **Source:** https://typeorm.io/docs/working-with-entity-manager/repository-api/: "update - Updates entities by entity id, ids or given conditions. Sets fields from supplied partial entity." and "executes UPDATE user SET category = ADULT WHERE age = 18". Source, tag 1.1.4: packages/typeorm/src/query-builder/result/UpdateResult.ts: "Number of affected rows/documents. Not all drivers support this".

#### TypeORM 1.x docs; source at tag 1.1.4: @VersionColumn and setLock("optimistic", version)

- **How it works:** @VersionColumn is a number that each update raises (version = version + 1). The check is on a read: findOne({ where: { id: 1 }, lock: { mode: "optimistic", version: 1 } }) loads the row and compares its version in memory with the given one. The later save() still writes WHERE id = ... with no version, so a change that lands between this read and the save is not noticed.
- **On by default:** No. Declare the column, and pass the expected version on a read. The counter itself then goes up without help.
- **Solves:** Case 1: no. Case 2: at most a detection. Case 3: no, not alone, because two workers can both pass the check and both write. It closes the long gap down to a short one between the check and the write; closing it fully needs a row lock around both, or update() with the version in its criteria.
- **On conflict:** On the read: OptimisticLockVersionMismatchError. On the write: nothing.
- **Cost:** An extra column and an extra read, with a window left open. The docs and the code disagree: the docs show setLock("optimistic", ...).getMany(), but the code throws OptimisticLockCanNotBeUsedError from getMany; only a single-row read is checked.
- **Source:** https://typeorm.io/docs/entity/entities/: "@VersionColumn is a special column that is automatically set to the version of the entity (incremental number) each time you call save of entity manager or repository". https://typeorm.io/docs/working-with-entity-manager/find-options/: "lock - Enables locking mechanism for query. Can be used only in findOne and findOneBy methods." Source, tag 1.1.4: query-builder/SelectQueryBuilder.ts:1706-1735 (the comparison, inside getOne), 1762-1764 (getMany throws); UpdateQueryBuilder.ts:682-692 (version + 1); SubjectExecutor.ts:590-595 (WHERE is the identifier only).

#### TypeORM 1.x docs; source at tag 1.1.4: setLock with pessimistic modes, and setOnLocked

- **How it works:** .setLock("pessimistic_write") adds FOR UPDATE to the select; other modes give FOR SHARE, FOR NO KEY UPDATE and FOR KEY SHARE on PostgreSQL. .setOnLocked("nowait" or "skip_locked") says what to do when the row is taken. The find options take the same as lock: { mode, onLocked }.
- **On by default:** No.
- **Solves:** Cases 1, 2 and 3, if every writer reads the row under the lock, decides and saves in the same transaction. Not a gap outside the transaction.
- **On conflict:** The other transaction waits by default; nowait gives a database error; skip_locked leaves the row out. Outside a transaction: PessimisticLockTransactionRequiredError.
- **Cost:** A held lock and an open transaction. Modes differ by database.
- **Source:** https://typeorm.io/docs/query-builder/select-query-builder/: "QueryBuilder supports both optimistic and pessimistic locking." and "By default, the database will wait for the lock. You can control that behavior by using setOnLocked". Source, tag 1.1.4: SelectQueryBuilder.ts:3477-3485 (throws PessimisticLockTransactionRequiredError).

#### MikroORM 7.2 docs; source at tag v7.2.16: Unit of Work: flush writes only the changed fields

- **How it works:** The entity manager keeps a copy of each row it loaded. em.flush() compares every loaded object with its copy and sends an UPDATE holding only the fields that differ, by primary key. Example: user.email = "x"; await em.flush(). Unlike TypeORM, the comparison is with the values first read, not with a fresh read.
- **On by default:** Yes.
- **Solves:** Case 1: yes, by default. Case 2: no, last write wins. Case 3: no; without a version property the WHERE holds only the primary key.
- **On conflict:** Silence.
- **Cost:** A copy of each loaded row in memory, and a comparison on each flush.
- **Source:** https://mikro-orm.io/docs/unit-of-work: "For each object it will compare the original property and association values with the values that are currently set on the object. If changes are detected then the object is queued for an UPDATE operation. Only the fields that actually changed are updated." Source, tag v7.2.16: packages/core/src/unit-of-work/ChangeSetPersister.ts, updateEntity (nativeUpdate by primary key when there is no version).

#### MikroORM 7.2 docs; source at tag v7.2.16: Version property (automatic optimistic lock)

- **How it works:** @Property({ version: true }) version!: number. On flush the update gets the version that was read in its WHERE, and the version goes up by one. If no row changed, the flush fails. A version read earlier can also be checked on a later read: em.findOne(User, id, { lockMode: LockMode.OPTIMISTIC, lockVersion: expectedVersion }).
- **On by default:** No. Declare the version property once per entity; after that every flush checks it.
- **Solves:** Case 1: loses nothing, but refuses the second writer needlessly. Case 2: detects; the winner is the caller's rule. Case 3: yes. The docs name the long gap as the reason for the feature. The version that was first read must be kept: with a fresh read at the end, the caller must pass the old version as lockVersion.
- **On conflict:** OptimisticLockError, and the transaction is rolled back.
- **Cost:** An extra column and a retry written by the caller. The docs prefer numbers, as timestamps can collide. In the source, an entity whose version was never loaded (a bare reference) is updated without the check.
- **Source:** https://mikro-orm.io/docs/transactions, version 7.2: "When changes to such an entity are persisted at the end of a long-running conversation the version of the entity is compared to the version in the database and if they don't match, a OptimisticLockError is thrown" and "a database transaction should not span across requests, the so-called \"user think time\"." Source, tag v7.2.16: packages/core/src/unit-of-work/ChangeSetPersister.ts:488-516 (version in the condition; skipped when it is null) and 578-586 (no affected rows gives the error).

#### MikroORM 7.2 docs; source at tag v7.2.16: concurrencyCheck on chosen properties

- **How it works:** @Property({ concurrencyCheck: true }) age: number. The update then carries the old value of that property in its WHERE, next to the primary key, so it is a compare-and-set on a real column with no version column. The entity must change at least one such property in the same flush, otherwise the update is refused before any SQL.
- **On by default:** No. Mark the properties.
- **Solves:** Case 3: yes, when the status is the marked property: WHERE id AND status = <old status> (derived from the source, not an example in the docs). Case 2: only as detection. Case 1: a poor fit, because an update that does not touch a marked property is refused.
- **On conflict:** OptimisticLockError, both when the old value no longer matches and when no marked property was changed.
- **Cost:** No extra column. Every update of the entity must change a marked property. A value that went away and came back is not noticed.
- **Source:** https://mikro-orm.io/docs/transactions, version 7.2: "They allow you to mark specific properties to be included in the concurrency check, just like the version field was. But this time, you will be responsible for updating the fields explicitly." and "When you try to update such entity without changing one of the concurrency fields, OptimisticLockError will be thrown." Source, tag v7.2.16: ChangeSetPersister.ts, checkConcurrencyKeys (cond[key] = changeSet.originalEntity![key]).

#### MikroORM 7.2 docs; source at tag v7.2.16: LockMode.PESSIMISTIC_* (row locks)

- **How it works:** em.findOne(User, id, { lockMode: LockMode.PESSIMISTIC_WRITE }) adds FOR UPDATE; em.lock(entity, mode) and QueryBuilder.setLockMode(mode) do the same. Six modes cover update and share, each plain, with SKIP LOCKED and with NOWAIT.
- **On by default:** No.
- **Solves:** Cases 1, 2 and 3, if every writer reads under the lock and flushes in the same transaction. Not a gap outside the transaction.
- **On conflict:** The other transaction waits; the _OR_FAIL modes fail at once; the _PARTIAL_ modes skip the row. Without an open transaction MikroORM throws.
- **Cost:** A held lock and an open transaction.
- **Source:** https://mikro-orm.io/docs/transactions, version 7.2: "Every Entity can be part of a pessimistic lock, there is no special metadata required to use this feature." and "For Pessimistic Locking to work, an open transaction is required. MikroORM will throw an Exception if you attempt to acquire a pessimistic lock and no transaction is running."

#### MikroORM source at tag v7.2.16: em.nativeUpdate(entity, where, data)

- **How it works:** One UPDATE with the caller's condition and no loaded entity: em.nativeUpdate(Job, { id, status: 'queued' }, { status: 'started' }). It returns a number. (The status example is mine.)
- **On by default:** No. It is a separate method.
- **Solves:** Case 1: yes, only the given fields. Case 2: yes, if a column can carry the rule. Case 3: yes.
- **On conflict:** A returned number of 0, no error. I read the signature, not the line that fills the number.
- **Cost:** It goes around the unit of work: loaded objects are not refreshed, and lifecycle hooks do not run.
- **Source:** mikro-orm v7.2.16 packages/core/src/EntityManager.ts:2438-2446: "Fires native update query. Calling this has no side effects on the context (identity map)." with return type Promise<number>. https://mikro-orm.io/docs/entity-manager: flush differs from nativeUpdate because "it uses the flush operation which handles event execution, so all life cycle hooks as well as flush events will be fired".

#### Drizzle ORM 1.0.0-rc.6 (vendored): update().set(values): only the passed columns

- **How it works:** set() takes an object with every key optional, drops the undefined ones and builds SET from the rest. db.update(doc).set({ title: 'a' }).where(eq(doc.id, 1)) gives update "doc" set "title" = $1 where "doc"."id" = $2. Drizzle does not know what the row looked like when it was read, so there is no diff: whatever is passed is written. null is written, undefined is not.
- **On by default:** Yes, it is how the builder works. Columns declared with $onUpdateFn are added to every update.
- **Solves:** Case 1: safe by default if each writer passes only its own column; passing the whole stale row puts the old value back. Cases 2 and 3: no, without a condition.
- **On conflict:** Silence.
- **Cost:** Nothing extra. The safety rests on what the caller passes; the type accepts a full row as readily as one column.
- **Source:** repos/drizzle/drizzle-orm/src/utils.ts:511-516: "Object.entries(values).filter(([, value]) => value !== undefined)" and "throw new Error('No values to set')"; src/pg-core/dialect.ts:163-193 (buildUpdateSet: "set[colName] !== undefined || tableColumns[colName]?.onUpdateFn !== undefined"); src/pg-core/query-builders/update.ts, type PgUpdateSetSource (every key optional). The SQL was printed by toSQL() at the installed 1.0.0-rc.6, with no database.

#### Drizzle ORM 1.0.0-rc.6 (vendored): update ... where(condition).returning(), or the row count

- **How it works:** The caller puts the expected state in where and asks for the changed rows: db.update(doc).set({ status: 'started' }).where(and(eq(doc.id, 1), eq(doc.status, 'queued'))).returning({ id: doc.id }). This gives update "doc" set "status" = $1 where (("doc"."id" = $2) and ("doc"."status" = $3)) returning "id". With returning() the result is an array of rows, empty when nothing matched. Without it the driver's raw result comes back; for the Effect PostgreSQL driver that object has rowCount.
- **On by default:** No. The caller writes the condition and reads the result.
- **Solves:** Case 3: yes. Case 2: yes, if a column records who set the value. Case 1: yes, only the named columns are set. It fits the long gap, because the condition is checked at write time. PostgreSQL supports this at READ COMMITTED: a second updater waits for the first, then tests its WHERE again on the new row.
- **On conflict:** An empty array or rowCount 0, never an error.
- **Cost:** The caller must check the result; an ignored empty array is a silent loss.
- **Source:** repos/drizzle/drizzle-orm/src/pg-core/query-builders/update.ts, doc comments of where() ("Calling this method will update only those rows that fulfill a specified condition.") and returning() ("Calling this method will return the specified fields of the updated rows."); src/pg-core/query-builders/prepare.ts:7-11: "without `returning` the driver's raw result comes back"; src/effect-postgres/session.ts:23-29 (the raw result type is Result from @effect/sql-pg); repos/effect/packages/sql/pg/src/PgConnection.ts:202-211: "The row count from the command tag, or `0` when the command reports none." PostgreSQL 18, https://www.postgresql.org/docs/18/transaction-iso.html: "The search condition of the command (the WHERE clause) is re-evaluated to see if the updated version of the row still matches the search condition." SQL printed by toSQL(), no database.

#### Drizzle ORM 1.0.0-rc.6 (vendored): select().for('update') (row lock on the core select)

- **How it works:** db.select({ id: doc.id }).from(doc).where(eq(doc.id, 1)).for('update', { skipLocked: true }) gives select "id" from "doc" where "doc"."id" = $1 for update skip locked. The strengths are 'update', 'no key update', 'share' and 'key share'; the options are of, noWait and skipLocked. The relational query (db.query.x.findFirst / findMany) has no such option: its config holds with, columns, where, extras, orderBy, offset, limit, strategy and comment.
- **On by default:** No. Only on the core select builder.
- **Solves:** Cases 1, 2 and 3, if every writer reads under the lock and writes in the same transaction. Not a gap outside the transaction.
- **On conflict:** The other transaction waits; noWait gives a database error; skipLocked leaves the row out.
- **Cost:** A held lock and an open transaction. I saw no check in for() that a transaction is open. A reader that wants a lock must use the core select, not the relational query.
- **Source:** repos/drizzle/drizzle-orm/src/pg-core/query-builders/select.ts:1074-1087: "Calling this method will specify a lock strength for this query that controls how strictly it acquires exclusive access to the rows being queried."; select.types.ts:171-187 (LockStrength, LockConfig); src/pg-core/dialect.ts:543-566 (the SQL text); src/relations.ts:659-708 (DBQueryConfig and DBQueryConfigRoot, no lock key). SQL printed by toSQL(), no database.

#### Drizzle ORM 1.0.0-rc.6 (vendored): No version or changed-field tracking; $onUpdateFn can raise a counter

- **How it works:** A search of drizzle-orm/src for "optimistic", "$version" and "versionColumn" finds only the retry option of the Aurora DSQL driver, so Drizzle has no version column and no comparison with an earlier read. The nearest building block is $onUpdateFn, which may return SQL: integer().$onUpdateFn(() => sql`version + 1`) adds "version" = version + 1 to every update built through Drizzle. The check stays with the caller: .where(and(eq(doc.id, 1), eq(doc.version, 3))).
- **On by default:** No. Both the counter and the condition are the caller's.
- **Solves:** With both parts written by hand it equals a version check: case 3 yes, case 2 detection only, case 1 refused needlessly. With the counter alone it solves nothing.
- **On conflict:** Zero rows, no error.
- **Cost:** An extra column. The counter is raised by Drizzle at run time, not by the database, so a write that goes around Drizzle does not raise it.
- **Source:** repos/drizzle/drizzle-orm/src/column-builder.ts:351-364: "The function will be called when the row is updated, and the returned value will be used as the column value if none is provided." and "This value does not affect the `drizzle-kit` behavior, it is only used at runtime in `drizzle-orm`."; src/pg-core/dialect.ts:179-185 (SQL from the function is used as is). The combination with version + 1 is my own test of toSQL(), not an example in the source.

#### Drizzle ORM 1.0.0-rc.6 (vendored): Transaction with an isolation level; occ retry on Aurora DSQL only

- **How it works:** db.transaction(fn, { isolationLevel: 'repeatable read' or 'serializable' }) sends set transaction isolation level ... first. The database aborts one of two conflicting transactions. Only the Aurora DSQL driver has an occ option, which runs the whole callback again on conflict.
- **On by default:** No. Without the setting the database default applies. For ordinary PostgreSQL I found no retry option.
- **Solves:** Cases 1, 2 and 3 when the read and the write are both inside. Not a gap outside the transaction.
- **On conflict:** The driver's error with SQLSTATE 40001; on DSQL with occ, an automatic retry.
- **Cost:** A retry loop. The callback may run several times, so it must have no outside side effects.
- **Source:** repos/drizzle/drizzle-orm/src/pg-core/session.ts:112-119 (isolationLevel values) and 203-207; src/pg-core/async/dsql/session.ts:9-31: "Re-run the transaction when it fails on an optimistic concurrency conflict" and "The callback may be invoked several times, so it must be idempotent".

#### Effect 4.2.1 (vendored): SqlModel.makeRepository: update() writes every field of the update variant

- **How it works:** The repository offers insert, insertVoid, update, updateVoid, findById and delete. update(value) takes the model's update variant and runs update <table> set <every key except the id> where <id> = ... returning *. The variant is a schema whose plain fields are all required: encoding { id: 1, title: 'x' } for a model that also has summary failed with "Missing key at [\"summary\"]". So the caller must send a value for every such column, usually from its stale copy.
- **On by default:** Yes, for anyone who uses the repository. The module is marked unstable.
- **Solves:** Case 1: no; this is the whole-row write of the problem. Case 2: no. Case 3: no; the options are tableName, spanPrefix, idColumn and softDeleteColumn, with no place for a condition.
- **On conflict:** Silence for a lost update. If no row matches the id, update() dies with a defect (an unexpected failure outside the typed errors), because NoSuchElementError is turned into Effect.die; updateVoid() reports nothing.
- **Cost:** Safe partial writes must be written as SQL beside the repository.
- **Source:** repos/effect/packages/effect/src/sql/SqlModel.ts:35-79 (options and methods), 130-153 ("update ${sql(options.tableName)} set ${sql.update(request, [idColumn])} where"), 161 (Effect.catchTag("NoSuchElementError", Effect.die)), 168-175 (updateVoid); src/sql/Statement.ts:1095-1099 (every key of the record except the omitted ones). The missing-key result: a run at the installed effect 4.2.1, no database.

#### Effect 4.2.1 (vendored): Model.Class: no version field; DateTimeUpdate is only a timestamp

- **How it works:** Model.Class derives six schemas from one declaration: select, insert, update, json, jsonCreate and jsonUpdate. Its field helpers cover generated ids, dates set on insert or update, JSON text, UUIDs and booleans. DateTimeUpdate puts the current time in the update variant, but nothing compares it with the stored one. A search of schema/Model.ts, SqlModel.ts, SqlSchema.ts and SqlResolver.ts for "version" finds nothing.
- **On by default:** Not offered.
- **Solves:** None of the three cases.
- **On conflict:** Nothing is detected.
- **Cost:** A version check would be written by hand in SQL.
- **Source:** repos/effect/packages/effect/src/schema/Model.ts:27-39 (the variants) and the doc of DateTimeUpdate (line 647): "It is set to the current `DateTime.Utc` on updates and inserts and is available for selection."

#### Effect 4.2.1 (vendored): Hand-written SQL: sql.update(partial), conditions and row locks

- **How it works:** sql.update(record, omit) renders an assignment for each key of the record it is given, so a record with one key writes one column. The WHERE and RETURNING are written in the template. There is no lock method on the client; Effect's own modules write the lock as text, for example FOR UPDATE SKIP LOCKED in its persisted queue, and pg_try_advisory_lock in its cluster storage.
- **On by default:** Not offered as a feature; it is plain SQL.
- **Solves:** Cases 1, 2 and 3, exactly as far as the SQL that is written does.
- **On conflict:** Zero rows, or whatever the written SQL gives.
- **Cost:** All of it is the caller's: the condition, the check of the result, the lock and the retry.
- **Source:** repos/effect/packages/effect/src/sql/Statement.ts:592-596 ("Update a single row") and 1095-1135; src/persistence/PersistedQueue.ts:1935-1947 (FOR UPDATE SKIP LOCKED); src/cluster/SqlRunnerStorage.ts:496 (pg_try_advisory_lock). The search for "optimistic", "for update" and "skip locked" over packages/effect/src and packages/sql found no locking helper in the sql modules.

#### Effect 4.2.1 (vendored): withTransaction with BeginTransaction and Effect.retry

- **How it works:** sql.withTransaction(effect) runs the queries in one transaction. The level is set by providing SqlClient.BeginTransaction with "BEGIN ISOLATION LEVEL SERIALIZABLE", and Effect.retry runs the whole effect again while the error's reason is SerializationError or DeadlockError.
- **On by default:** No. The level and the retry are both added by the caller.
- **Solves:** Cases 1, 2 and 3 when the read and the write are both inside. Not a gap outside the transaction. Effect.tx, which its docs call "optimistic with retry", covers in-memory TxRef values, not database rows.
- **On conflict:** A SqlError whose reason is SerializationError or DeadlockError, then a retry if one was added.
- **Cost:** A retry loop; the effect may run several times. The docs warn not to retry a ConnectionError, as the commit may have gone through.
- **Source:** repos/effect/packages/effect/src/sql/SqlClient.ts:76-137: "To retry serialization failures or deadlocks, wrap the outermost `withTransaction` in `Effect.retry`. Each attempt starts a fresh transaction and re-runs the whole effect, including `COMMIT`."; src/Effect.ts, doc of tx: "\"all or nothing\" with respect to changes made to transactional values (i.e. TxRef)" and "Effect transactions are optimistic with retry."

#### Effect 4.2.1 (vendored): Differ and JsonPatch (a diff of two values)

- **How it works:** Differ is an interface with four members: empty, diff(old, new), combine(first, second) and patch(old, patch). It holds no implementation. JsonPatch.get(old, new) returns an ordered list of add, remove and replace operations with JSON Pointer paths, and JsonPatch.apply(patch, value) replays the list on a copy; for { title: 'a', summary: 's' } and { title: 'b', summary: 's' } it returned one replace of /title. Schema.toDifferJsonPatch(schema) builds a Differ for a schema's type out of JsonPatch.
- **On by default:** No. They are plain functions the caller runs; in packages/*/src they are used for schemas, HTTP API and OpenAPI documents and the AG-UI schema, and by none of the sql modules.
- **Solves:** None alone. They can tell which fields changed between two values in memory, which is the first half of a partial write (case 1). They touch no database and check no version, so they give nothing for cases 2 and 3.
- **On conflict:** No conflict is detected. apply throws on an invalid path, a missing property or an index out of bounds.
- **Cost:** Both the old and the new value must be kept. Arrays are compared by position, and the caller must turn the operations into columns.
- **Source:** repos/effect/packages/effect/src/Differ.ts:1-33: "compares an old and new value, creates a patch for the difference, combines patches in order, and applies a patch to an old value"; src/JsonPatch.ts:1-11: "computes and applies deterministic patch documents for JSON values"; src/Schema.ts:18523 toDifferJsonPatch: "Derives a JSON Patch differ from a codec." The example: a run at the installed effect 4.2.1.

Unverified in this family:

- TypeORM: that saving a full stale entity puts the other column back is read from the source of tag 1.1.4 (the row is re-read, then every defined property that differs is written). I did not run it against a database.
- TypeORM: the version column is also among the compared properties (its exclusion is commented out in SubjectChangedColumnsComputer.ts), so a stale entity may write its old version number back. I read this in the code and did not run it.
- Prisma 7: a version mismatch in update() is assumed to give P2025. The docs say P2025 is thrown "if the record to update does not exist" and show the version filter, but do not join the two in one sentence.
- Prisma 7: no row-lock method was found on the three pages searched (transactions, client reference, raw queries). I did not search the rest of the v7 docs or its source. The GitHub issue titled "SELECT FOR UPDATE" (prisma/orm 8580) is closed; I did not read why.
- Prisma 8: that it has no built-in version check rests on a search of five pages (transactions, writing data, advanced queries, ORM client reference, SQL builder reference), not on its source.
- The SQL that Prisma 8 sends for updateFirst was not seen; the docs only say it finds the row by its primary key or a unique key.
- Ecto's ecto_sql code was read at v3.15.0 for the UPDATE text and the zero-rows branch. The full SQL shown for optimistic_lock is put together from that code; the docs do not print it.
- MikroORM: that nativeUpdate's returned number is the count of affected rows was not traced to the line that returns it.
- No concurrent run was made against any database. The two-writer outcomes follow from the SQL each tool sends and from the PostgreSQL 18 page on READ COMMITTED.
- The status examples for Ecto update_all, TypeORM update and MikroORM nativeUpdate are my own, built from the documented call forms; the docs show other columns.

### Family: The database itself: PostgreSQL 18 (docs pages at postgresql.org/docs/18, footer/nav says "PostgreSQL 18.7 Documentation"; source notes and isolation tests from branch REL_18_STABLE at commit a5f50d90e47208f210a782950be7be3e08e8b972, 2026-12-23)

ANSWER A. "UPDATE t SET status='started' WHERE id=$1 AND status='queued'", sent by two connections at once, is safe at READ COMMITTED with no explicit lock. The second UPDATE waits for the first to commit, then checks its WHERE clause again on the new version of the row. It sees 'started', does not match, and changes zero rows. If the first rolls back, the second proceeds and wins, so exactly one move takes effect. PostgreSQL's own isolation test records this shape of race, with "(0 rows)" for the second writer.
ANSWER B. "UPDATE t SET title=..." on one connection and "UPDATE t SET summary=..." on another is safe for both columns. An UPDATE changes only the columns named in SET, and a second updater that had to wait applies its change to the already updated version of the row, not to its old snapshot. The lost column in case 1 therefore comes from the client naming a column in SET with a stale value; the database will faithfully write what it is told.
BY DEFAULT: the isolation level is READ COMMITTED, and the wait and the re-check are automatic. The database does not notice that a value the client sends was computed from an old read. Case 1 needs a narrow SET list. Cases 2 and 3 need the business rule written into the WHERE clause. Losing is not an error: the caller sees "UPDATE 0", or no rows from RETURNING, and must look at it.
ON REQUEST: REPEATABLE READ and SERIALIZABLE turn the lost race into error 40001, and the application must retry the whole transaction. Row locks and transaction-level advisory locks make the others wait. All of these protect only while a transaction is open, so none covers a gap of seconds between a read and a write that are not in one transaction. The docs also warn against holding transactions open for long. A session-level advisory lock can span such a gap, but it occupies a connection and works only if every writer asks for it.
VERSION CHECKS: the docs describe xmin as the ID of the transaction that inserted this row version. They do not offer it as an optimistic-lock token, and they warn against relying on transaction IDs being unique over the long term. A timestamptz holds microseconds, so a client that keeps only milliseconds will usually fail an equality comparison.

#### PostgreSQL 18: UPDATE that names only the changed columns (SET list)

- **How it works:** The client sends 'UPDATE t SET title = $1 WHERE id = $2' and another client sends 'UPDATE t SET summary = $1 WHERE id = $2'. Columns not in SET keep the value they have in the row version being updated. If the two overlap, the second waits for the first to commit and then applies its SET to the new row version, so it carries the first writer's column forward. Nothing is compared except the WHERE clause.
- **On by default:** Yes, as a property of the UPDATE statement at READ COMMITTED. The client must send a narrow SET list: if it lists every column with values from a stale copy, those stale values are written.
- **Solves:** Case 1: yes. Both columns survive in either order. Case 2: no. Both name the same column, so the later write wins. Case 3: no, unless a condition on the status is added to WHERE.
- **On conflict:** At READ COMMITTED there is no conflict to report: both statements return 'UPDATE 1'. The second may wait for the first transaction to end. At REPEATABLE READ or SERIALIZABLE the second fails with 40001 instead, although the columns differ, because the check is per row.
- **Cost:** No extra column and no extra read. The row lock is held until the writer's transaction ends, so a second writer waits that long. A rule that spans two columns (title and summary must agree) is not protected.
- **Source:** https://www.postgresql.org/docs/18/sql-update.html (18): "Only the columns to be modified need be mentioned in the SET clause; columns not explicitly modified retain their previous values." https://www.postgresql.org/docs/18/transaction-iso.html section 13.2.1: "If the first updater commits, the second updater will ignore the row if the first updater deleted it, otherwise it will attempt to apply its operation to the updated version of the row." Source notes, src/backend/executor/README:367-372 at a5f50d90: "The basic idea in READ COMMITTED mode is to take the modified tuple committed by the concurrent transaction (after waiting for it to commit, if need be) and re-evaluate the query qualifications to see if it would still meet the quals.  If so, we regenerate the updated tuple (if we are doing an UPDATE) from the modified tuple, and finally update/delete the modified tuple." ('tuple' means row version, 'quals' means the WHERE conditions.) The conclusion about title and summary combines these passages; no page gives that exact example.

#### PostgreSQL 18: Conditional UPDATE at READ COMMITTED (compare-and-set in one statement; the docs describe the behaviour but do not use that name)

- **How it works:** The client sends 'UPDATE t SET status = 'started' WHERE id = $1 AND status = 'queued''. The second connection finds the row through its snapshot, waits while the first transaction is open, and then evaluates WHERE again on the committed new version. The status is now 'started', so the row no longer matches and is skipped. If the first rolled back, the second updates the original row. PostgreSQL's own test shows the same shape: s1 runs 'UPDATE accounts SET balance = balance + 500 WHERE accountid = 'checking''; s2 runs 'UPDATE accounts SET balance = balance + 1000 WHERE accountid = 'checking' AND balance < 1000 RETURNING balance', waits, and after s1 commits returns '(0 rows)', leaving the balance at 1100.
- **On by default:** The wait and re-check are on by default, because READ COMMITTED is the default level. The condition itself must be written in the WHERE clause.
- **Solves:** Case 3: yes, exactly one move wins, and 'WHERE status = 'started'' likewise stops a completion of a row already failed. Case 2: yes, if the rule can be read from the row itself. For example, the automatic write carries a condition such as 'AND title_set_by_user = false', and the user's write is unconditional and sets that flag in the same statement. Automatic write second: it matches zero rows. User write second: it overwrites. (This example is deduced from the quoted rule, not taken from the docs.) Case 1: not needed; a narrow SET list is enough. The gap of seconds does not matter, because the check happens at write time, not at read time.
- **On conflict:** Zero rows and no error: the command tag is 'UPDATE 0', or RETURNING yields no rows. The caller must check.
- **Cost:** No held lock across the gap, no extra read and no retry loop. Zero rows does not say why: the row may be missing or in another state, and telling them apart takes another read. The re-check uses the new version of the target row only; other rows and tables read by the condition stay at the statement's snapshot. A row that did not match at the start of the statement is not revisited if it starts to match later (the docs' website.hits example).
- **Source:** https://www.postgresql.org/docs/18/transaction-iso.html section 13.2.1: "In this case, the would-be updater will wait for the first updating transaction to commit or roll back (if it is still in progress). If the first updater rolls back, then its effects are negated and the second updater can proceed with updating the originally found row." and "The search condition of the command (the WHERE clause) is re-evaluated to see if the updated version of the row still matches the search condition. If so, the second updater proceeds with its operation using the updated version of the row." Limit, same section: "it can see the effects of concurrent updating commands on the same rows it is trying to update, but it does not see effects of those commands on other rows in the database. This behavior makes Read Committed mode unsuitable for commands that involve complex search conditions; however, it is just right for simpler cases." Default level: "Read Committed is the default isolation level in PostgreSQL." Test: src/test/isolation/expected/eval-plan-qual.out, permutation 'wy1 wy2 c1 c2 read' starting at line 27, https://github.com/postgres/postgres/blob/a5f50d90e47208f210a782950be7be3e08e8b972/src/test/isolation/expected/eval-plan-qual.out (the project's recorded expected output; I did not run it).

#### PostgreSQL 18: Row count (command tag) and UPDATE ... RETURNING as the win/lose signal

- **How it works:** After an UPDATE the server sends a command tag 'UPDATE count'. With 'RETURNING id, status' it also sends one result row for each row it really updated, so an empty result means the write lost. Since 18's syntax also allows 'RETURNING old.x, new.x', the caller can get the value before and after in one statement, for example 'UPDATE products SET price = price * 1.10 WHERE price <= 99.99 RETURNING name, old.price AS old_price, new.price AS new_price'.
- **On by default:** The count is always sent. RETURNING must be written in the statement. The caller must read either one; the database does not treat zero as a failure.
- **Solves:** Solves no case by itself. It is how the caller of a conditional UPDATE (cases 2 and 3) learns whether it won. It also saves a read after the write.
- **On conflict:** Count 0, or an empty RETURNING result. No error is raised.
- **Cost:** If the caller ignores the count, a lost write is silent. The count includes rows whose values did not change, so 1 means 'matched', not 'different'. A BEFORE UPDATE trigger can suppress an update and lower the count. A losing statement returns no row, so it cannot show the current state.
- **Source:** https://www.postgresql.org/docs/18/sql-update.html, Outputs: "The count is the number of rows updated, including matched rows whose values did not change. Note that the number may be less than the number of rows that matched the condition when updates were suppressed by a BEFORE UPDATE trigger. If count is 0, no rows were updated by the query (this is not considered an error)." Same page: "The optional RETURNING clause causes UPDATE to compute and return value(s) based on each row actually updated." https://www.postgresql.org/docs/18/dml-returning.html: "In each of these commands, it is also possible to explicitly return the old and new content of the modified row." https://www.postgresql.org/docs/18/protocol-message-formats.html: "For an UPDATE command, the tag is UPDATE rows where rows is the number of rows updated."

#### PostgreSQL 18: REPEATABLE READ isolation (fail on a row changed since the transaction's snapshot)

- **How it works:** The client opens 'BEGIN ISOLATION LEVEL REPEATABLE READ', reads, then updates in the same transaction. All its statements see one snapshot, fixed at its first query. If the row it tries to update or lock was changed and committed by another transaction after that snapshot, PostgreSQL raises an error instead of re-checking WHERE. The application then runs the whole transaction again from the start, including the read.
- **On by default:** No. It is requested per transaction with SET TRANSACTION or BEGIN, or through the setting default_transaction_isolation, whose default is 'read committed'.
- **Solves:** Cases 1, 2 and 3 when the read and the write are in one transaction: the stale write is refused, and the retry decides from fresh data. For case 2 the retried code must itself apply the rule that the user wins. It does not solve them when the read happened before the transaction began, as in the gap of seconds: the new snapshot already contains the other writer's change, so no conflict is seen (deduced from the quoted rule).
- **On conflict:** "ERROR: could not serialize access due to concurrent update", SQLSTATE 40001 (serialization_failure). The transaction is rolled back.
- **Cost:** A retry loop around the whole transaction, and possibly several attempts under contention. It is stricter than case 1 needs: two writers of different columns of one row also conflict. PostgreSQL has no automatic retry. Covering a slow call means holding a transaction open and redoing the call on retry.
- **Source:** https://www.postgresql.org/docs/18/transaction-iso.html section 13.2.2: "But if the first updater commits (and actually updated or deleted the row, not just locked it) then the repeatable read transaction will be rolled back with the message ERROR: could not serialize access due to concurrent update because a repeatable read transaction cannot modify or lock rows changed by other transactions after the repeatable read transaction began." and "When an application receives this error message, it should abort the current transaction and retry the whole transaction from the beginning." https://www.postgresql.org/docs/18/mvcc-serialization-failure-handling.html: "It is important to retry the complete transaction, including all logic that decides which SQL to issue and/or which values to use. Therefore, PostgreSQL does not offer an automatic retry facility, since it cannot do so with any guarantee of correctness." Default: https://www.postgresql.org/docs/18/runtime-config-client.html: "The default is “read committed”."

#### PostgreSQL 18: SERIALIZABLE isolation

- **How it works:** It behaves like REPEATABLE READ and also tracks what each transaction read. If a set of concurrent transactions could not have happened one after another in some order, one is rolled back. This catches conflicts where the transactions read each other's data but write different rows.
- **On by default:** No. It is requested per transaction or by default_transaction_isolation. The guarantee holds only when all the relevant reads and writes use it.
- **Solves:** Cases 1, 2 and 3 inside one transaction, as with REPEATABLE READ, plus rules that span several rows. It does not connect a read made in an earlier transaction to a later write, so it does not cover the gap (deduced: the docs' guarantee is about transactions).
- **On conflict:** SQLSTATE 40001: either "could not serialize access due to concurrent update" or "could not serialize access due to read/write dependencies among transactions". The application retries the whole transaction.
- **Cost:** Overhead to track reads, plus retries, including some for conflicts that a true one-by-one run would not have. Data read must not be trusted until the transaction commits. Not available on hot standby replicas.
- **Source:** https://www.postgresql.org/docs/18/transaction-iso.html section 13.2.3: "In fact, this isolation level works exactly the same as Repeatable Read except that it also monitors for conditions which could make execution of a concurrent set of serializable transactions behave in a manner inconsistent with all possible serial (one at a time) executions of those transactions." and "It is important that an environment which uses this technique have a generalized way of handling serialization failures (which always return with an SQLSTATE value of '40001')". https://www.postgresql.org/docs/18/applevel-consistency.html: "If the Serializable transaction isolation level is used for all writes and for all reads which need a consistent view of the data, no other effort is required to ensure consistency."

#### PostgreSQL 18: SELECT ... FOR UPDATE / FOR NO KEY UPDATE (exclusive row lock, pessimistic locking)

- **How it works:** In one transaction the client runs 'SELECT * FROM t WHERE id = $1 FOR UPDATE', decides, then runs UPDATE and COMMIT. Other writers and lockers of that row wait until the transaction ends; plain SELECTs do not. At READ COMMITTED the SELECT itself waits for an earlier writer and returns the updated row, so the decision is made on fresh data. FOR NO KEY UPDATE is the weaker form: it does not block FOR KEY SHARE lockers, and it is the lock an ordinary UPDATE of non-key columns already takes.
- **On by default:** The explicit SELECT lock: no, it must be written. Every UPDATE takes such a row lock by itself.
- **Solves:** Cases 1, 2 and 3 when read, decision and write are in one transaction and the code re-checks the status or the owner of the title after getting the lock. Not the gap outside a transaction: the lock ends with the transaction. A plain read followed later by an unconditional write is not protected by another process's lock; that write only waits and then goes through.
- **On conflict:** By default the other session waits, with no time limit unless one is set. At REPEATABLE READ or SERIALIZABLE an error is raised if the row changed since the transaction started. With lock_timeout set, the waiting statement is aborted.
- **Cost:** One extra read, and a disk write to mark the row locked. The transaction and its connection stay open while the lock is held, so holding it during a slow external call blocks every other writer of the row; the docs call long-held transactions a bad idea. More locks mean more risk of deadlock.
- **Source:** https://www.postgresql.org/docs/18/explicit-locking.html section 13.3.2: "This prevents them from being locked, modified or deleted by other transactions until the current transaction ends." "Row-level locks do not affect data querying; they block only writers and lockers to the same row. Row-level locks are released at transaction end or during savepoint rollback". FOR NO KEY UPDATE: "this lock will not block SELECT FOR KEY SHARE commands that attempt to acquire a lock on the same rows. This lock mode is also acquired by any UPDATE that does not acquire a FOR UPDATE lock." Section 13.3.4: "This means it is a bad idea for applications to hold transactions open for long periods of time (e.g., while waiting for user input)." https://www.postgresql.org/docs/18/applevel-consistency.html: "SELECT FOR UPDATE temporarily blocks other transactions from acquiring the same lock or executing an UPDATE or DELETE which would affect the locked row, but once the transaction holding this lock commits or rolls back, a blocked transaction will proceed with the conflicting operation unless an actual UPDATE of the row was performed while the lock was held."

#### PostgreSQL 18: SELECT ... FOR SHARE (shared row lock)

- **How it works:** 'SELECT ... FOR SHARE' lets several transactions hold the lock on one row together, and makes any UPDATE, DELETE or exclusive lock of it wait. It keeps a row unchanged while something else is written on the strength of it.
- **On by default:** No, it must be written in the SELECT.
- **Solves:** Poor fit for all three cases. Two readers can both hold the shared lock, and if both then try to update the same row each waits for the other, which is a deadlock (deduced from the lock table and the deadlock section; the docs do not give this exact example). It is for guarding a row that is read, not one about to be changed.
- **On conflict:** The writer waits. In the two-reader upgrade above, one transaction is aborted with 40P01 (deadlock_detected).
- **Cost:** Lock held until the transaction ends, a disk write for marking the row, and a deadlock risk on upgrade. The docs advise taking the strongest needed lock first.
- **Source:** https://www.postgresql.org/docs/18/explicit-locking.html section 13.3.2: "A shared lock blocks other transactions from performing UPDATE, DELETE, SELECT FOR UPDATE or SELECT FOR NO KEY UPDATE on these rows, but it does not prevent them from performing SELECT FOR SHARE or SELECT FOR KEY SHARE." Section 13.3.4: "One should also ensure that the first lock acquired on an object in a transaction is the most restrictive mode that will be needed for that object."

#### PostgreSQL 18: NOWAIT and SKIP LOCKED

- **How it works:** They are added to a locking SELECT: 'SELECT ... FOR UPDATE NOWAIT' fails at once if the row is locked, and 'SELECT ... FOR UPDATE SKIP LOCKED LIMIT 1' leaves out locked rows and takes the next free one. SKIP LOCKED is meant for several workers taking work from a queue-like table.
- **On by default:** No, written per statement. The default is to wait.
- **Solves:** Case 3 in the form 'several workers each claim a different queued row', if the claiming transaction also updates the status before it commits. They change only how a clash is met, not whether the lock protects, so cases 1 and 2 are no better than with a plain row lock. They do not bridge the gap outside a transaction.
- **On conflict:** NOWAIT: an error (the error list has 55P03 lock_not_available). SKIP LOCKED: the row is silently missing from the result.
- **Cost:** NOWAIT needs error handling and perhaps a retry. SKIP LOCKED gives an incomplete view of the data by design; an empty result can mean 'busy', not 'none'. The lock still lasts as long as the transaction.
- **Source:** https://www.postgresql.org/docs/18/sql-select.html, The Locking Clause: "With NOWAIT, the statement reports an error, rather than waiting, if a selected row cannot be locked immediately. With SKIP LOCKED, any selected rows that cannot be immediately locked are skipped. Skipping locked rows provides an inconsistent view of the data, so this is not suitable for general purpose work, but can be used to avoid lock contention with multiple consumers accessing a queue-like table." The code 55P03 is listed in https://www.postgresql.org/docs/18/errcodes-appendix.html; that NOWAIT raises exactly this code is not stated on the pages read.

#### PostgreSQL 18: Deadlock detection and lock time limits

- **How it works:** If two transactions each wait for a lock the other holds, PostgreSQL notices after deadlock_timeout (one second by default) and aborts one. Plain UPDATEs can cause this too: T1 updates row A then B, while T2 updates B then A. lock_timeout aborts a statement that waits too long for any lock, and idle_in_transaction_session_timeout ends a session that sits idle in an open transaction.
- **On by default:** Deadlock detection: yes. lock_timeout and idle_in_transaction_session_timeout: off (zero).
- **Solves:** None of the cases. It is a failure mode of the locking techniques and the safety net around them. A single one-row UPDATE per transaction holds only one row at a time, so this row-against-row pattern does not arise from it (deduced from the docs' example).
- **On conflict:** One transaction is aborted with 40P01 (deadlock_detected); which one cannot be predicted. The docs say retrying it may be advisable.
- **Cost:** All code paths must lock several rows in one agreed order, or be ready to retry. Without lock_timeout a wait can last as long as the other transaction.
- **Source:** https://www.postgresql.org/docs/18/explicit-locking.html section 13.3.4: "PostgreSQL automatically detects deadlock situations and resolves them by aborting one of the transactions involved, allowing the other(s) to complete." "The best defense against deadlocks is generally to avoid them by being certain that all applications using a database acquire locks on multiple objects in a consistent order." "So long as no deadlock situation is detected, a transaction seeking either a table-level or row-level lock will wait indefinitely for conflicting locks to be released." https://www.postgresql.org/docs/18/mvcc-serialization-failure-handling.html: "It may also be advisable to retry deadlock failures. These have the SQLSTATE code 40P01 (deadlock_detected)." https://www.postgresql.org/docs/18/runtime-config-locks.html: "The default is one second (1s)"; https://www.postgresql.org/docs/18/runtime-config-client.html, for lock_timeout and for idle_in_transaction_session_timeout: "A value of zero (the default) disables the timeout."

#### PostgreSQL 18: Advisory locks

- **How it works:** The application locks a number of its own choosing, not a row: 'SELECT pg_advisory_xact_lock($key)' waits and holds the lock until the transaction ends; 'SELECT pg_advisory_lock($key)' holds it until it is unlocked or the session ends; the 'pg_try_...' forms return true or false at once instead of waiting. The database compares only the keys and knows nothing of the rows they stand for.
- **On by default:** No. Every writer must ask for the lock, with the same key.
- **Solves:** Any of the three cases, only if every writer takes the lock before its read and holds it past its write. The session-level form is the one lock here that can span a gap with no open transaction, because it belongs to the connection. The transaction-level form cannot. A writer that skips the lock (say, the user's rename path) is not held back. It gives turns, not a business rule: case 2 still needs the check.
- **On conflict:** pg_advisory_lock waits; pg_try_advisory_lock returns false. A write that never took the lock succeeds, and nothing is reported.
- **Cost:** The session-level form ties up one connection for the whole gap, survives a rollback, and must be unlocked as many times as it was taken on the same connection. The number of locks is bounded by shared memory. Keys must be designed and kept consistent by the application.
- **Source:** https://www.postgresql.org/docs/18/explicit-locking.html section 13.3.5: "These are called advisory locks, because the system does not enforce their use — it is up to the application to use them correctly." "Once acquired at session level, an advisory lock is held until explicitly released or the session ends. Unlike standard lock requests, session-level advisory lock requests do not honor transaction semantics: a lock acquired during a transaction that is later rolled back will still be held following the rollback". "Transaction-level lock requests, on the other hand, behave more like regular lock requests: they are automatically released at the end of the transaction". https://www.postgresql.org/docs/18/functions-admin.html (Table 9.109), pg_try_advisory_lock: "This will either obtain the lock immediately and return true, or return false without waiting if the lock cannot be acquired immediately." 13.1 Introduction: "application-defined advisory locks provide a mechanism for acquiring locks that are not tied to a single transaction."

#### PostgreSQL 18: System column xmin used as a row version

- **How it works:** Every row version carries xmin, the ID of the transaction that wrote it. A client could read 'SELECT xmin, ... WHERE id = $1' and later send 'UPDATE ... WHERE id = $1 AND xmin = $2'; an update by another transaction gives the row a new xmin, so the condition fails. The PostgreSQL pages read do NOT present this use. They define xmin in terms of a 'row version', tell readers they need not be concerned with system columns, and warn about ID reuse.
- **On by default:** The column always exists. Comparing it is up to the client, and the docs neither recommend nor forbid it.
- **Solves:** As a condition in a single UPDATE it would detect any change of the row since the read, also across a gap outside a transaction (deduced from the definition and the re-check of WHERE). Case 1: detected, but as a conflict even though the columns differ. Case 2: it tells only that something changed, not who must win. Case 3: stops the second move, but also fails when an unrelated column changed.
- **On conflict:** Zero rows, as for any conditional UPDATE, then a new read and a decision or retry by the client.
- **Cost:** No column to add, but the token is 32 bits and wraps around, it changes on every update of the row by another transaction, and its use as a token is not something the docs promise. Two updates inside one transaction carry the same transaction ID.
- **Source:** https://www.postgresql.org/docs/18/ddl-system-columns.html: "The identity (transaction ID) of the inserting transaction for this row version. (A row version is an individual state of a row; each update of a row creates a new row version for the same logical row.)" "You do not really need to be concerned about these columns; just know they exist." "Transaction identifiers are also 32-bit quantities. In a long-lived database it is possible for transaction IDs to wrap around. ... It is unwise, however, to depend on the uniqueness of transaction IDs over the long term (more than one billion transactions)." On freezing (marking old rows), https://www.postgresql.org/docs/18/routine-vacuuming.html: "Newer versions just set a flag bit, preserving the row's original xmin for possible forensic use."

#### PostgreSQL 18 (with ECMAScript Date as the millisecond client): timestamptz column compared for equality as a version

- **How it works:** The client reads updated_at and later sends 'UPDATE ... SET updated_at = now() WHERE id = $1 AND updated_at = $2'. PostgreSQL stores timestamptz as a 64-bit count of microseconds. A JavaScript Date holds whole milliseconds, so 14:39:53.662522 becomes 14:39:53.662 and no longer equals the stored value. The types offer two ways to line the two up: keep the column at three digits, timestamptz(3), or keep the full value in the client, for example as text.
- **On by default:** No. The column and the comparison are the application's. Microsecond storage is the default precision of the type.
- **Solves:** With matching precision it detects any change since the read, also across the gap, with the same limits as any whole-row version: case 1 becomes a false conflict, case 2 gets no winner rule, case 3 is stopped. With mismatched precision it solves nothing: the write is refused even when nobody else wrote, unless the stored microseconds happen to end in 000 (deduced from the two precisions).
- **On conflict:** Zero rows. With mismatched precision, zero rows nearly every time, which looks like constant conflict; a retry loop would never succeed on such a row.
- **Cost:** An extra column that every write must set. now() is the transaction's start time, so it is the same for all changes in one transaction and follows start order, not commit order. Lower precision makes two writes with the same stamp likelier, and equality cannot tell those apart (deduced).
- **Source:** https://www.postgresql.org/docs/18/datatype-datetime.html, Table 8.9, row 'timestamp [ (p) ] with time zone': resolution "1 microsecond"; and "time, timestamp, and interval accept an optional precision value p which specifies the number of fractional digits retained in the seconds field. By default, there is no explicit bound on precision. The allowed range of p is from 0 to 6." src/include/datatype/timestamp.h:28-29 at a5f50d90: "Timestamps, as well as the h/m/s fields of intervals, are stored as int64 values with units of microseconds." https://www.postgresql.org/docs/18/functions-datetime.html: "Since these functions return the start time of the current transaction, their values do not change during the transaction. This is considered a feature: the intent is to allow a single transaction to have a consistent notion of the “current” time, so that multiple modifications within the same transaction bear the same time stamp." Client side: https://tc39.es/ecma262/multipage/numbers-and-dates.html section 21.4.1.1: "An ECMAScript time value is a Number, either an integral Number representing an instant in time to millisecond precision (referred to as a finite time value) or NaN representing no specific instant." The PostgreSQL docs do not themselves warn about millisecond clients.

Unverified in this family:

- Nothing was run against a live PostgreSQL server, because the task forbids it. The behaviour is taken from the documentation, the executor's README and the expected output that PostgreSQL ships with its isolation tests.
- No page gives the exact title/summary example or the exact queued/started example. Both answers apply the quoted general rules, and the balance test has the same shape as the second.
- The PostgreSQL pages read do not say whether xmin may be used as an optimistic-lock token. I found no recommendation and no prohibition, but I did not search the whole manual.
- That NOWAIT and lock_timeout raise SQLSTATE 55P03 (lock_not_available): the code is in the error list, but the pages read do not tie it to these options.
- How a given client driver converts timestamptz (to a Date, to text, truncated or rounded) was not checked; only the precision of the two types was.
- The points marked 'deduced' in the entries are reasoning from the quoted passages, not statements of the docs: isolation levels not covering a read made before the transaction, the FOR SHARE upgrade deadlock, the user-wins condition, xmin and timestamp as tokens across the gap.
- Whether a connection pooler keeps one server connection for a session-level advisory lock across several statements was not researched.
- The project's actual server version was not checked; version 18 was taken from the task text.

### Family: Pattern literature: Fowler's enterprise patterns, Kleppmann on lost updates, Domain-Driven Design aggregates, event-sourced stores, HTTP conditional requests, CQRS commands

These are texts and standards, so nothing is "on by default": each pattern works only where the code applies it. Fowler's catalog pages for Active Record, Row Data Gateway and Data Mapper say nothing about two concurrent writers. That protection sits in separate patterns: Optimistic Offline Lock (check at commit that nothing changed) and Pessimistic Offline Lock (take a lock before the work). Both are written for work that spans several database transactions, which is the long-gap situation in the question. The most common answer across the family is a version check: remember the version you read, and refuse the write if it has moved. A version on the whole row or aggregate (a group of objects saved as one unit) stops lost writes in cases 1 and 3. In case 1 it also refuses harmless edits to different fields. Vernon's paper calls that a sign the aggregate is too big, and Dahan's article says it gets worse as entities get more fields. For case 1 the more direct remedies are writing only the changed field (Kleppmann's lecture notes show a title edit and a time edit both surviving) and commands that name one change. For case 3 the closest fit is compare-and-set (overwrite only if the current value is the expected one) or an expected version; one mover wins and the other is refused. For case 2 a version check only reports the clash, because nothing in it knows that a user outranks a generator. The CQRS texts are the only ones here that address case 2: name the intent in the command, and write the rule so the result does not depend on which command came first. "Solves" lines below that go beyond the quoted passage are my reasoning and are marked so.

#### Patterns of Enterprise Application Architecture, public catalog page (David Rice, page dated 05 March 2003): Optimistic Offline Lock

- **How it works:** Work is done without holding a lock. Just before saving, the code checks that the changes do not conflict with changes another session made since the read. The check and the update must run in one database transaction. The catalog page shows no SQL and does not mention a version column. A third-party summary of the pattern (architect-handbook, not the book) describes the usual form: a version number per record, compared with the version held in the session, and increased on each save.
- **On by default:** No. The application must apply it to every write of the record.
- **Solves:** Case 1: yes, no column is silently put back, but with one version per record an edit to a different column is refused too (my reasoning). Case 2: detects the clash only; it does not know who should win (my reasoning). Case 3: yes, of two workers that read the same state only one passes the check (my reasoning). It is meant for the long gap: the page starts from work that 'executes across a series of system transactions'.
- **On conflict:** The page says the conflict is detected and the transaction rolled back. It names no error. The third-party summary says the work 'must either abort or attempt to resolve the conflict and retry'.
- **Cost:** The conflict is found only at the end, so the finished work is wasted; the Pessimistic Offline Lock page says the victims 'will do all the transaction work only to find at the last minute that the whole thing will fail'. By the third-party summary, also a version stored per record.
- **Source:** https://martinfowler.com/eaaCatalog/optimisticOfflineLock.html : 'Optimistic Offline Lock solves this problem by validating that the changes about to be committed by one session don't conflict with the changes of another session.' and 'So long as the validation and the updates occur within a single system transaction the business transaction will display consistency.' Secondary, for the version number: https://herrera-ignacio.github.io/architect-handbook/legacy/design-patterns/offline-concurrency/optimistic-offline-lock/ : 'The most common implementation is to associate a version number with each record in your system.'

#### Patterns of Enterprise Application Architecture, public catalog page (David Rice, 05 March 2003): Pessimistic Offline Lock

- **How it works:** The work must take a lock on the data before it starts to use it. The lock belongs to the application, not to one open database transaction, because the work spans several of them. The page says to try the optimistic form first, and to use this one when late failures would waste too much work. It shows no SQL or lock table; how to store and release the lock is left to the book.
- **On by default:** No. The application must take the lock everywhere the data is used.
- **Solves:** Case 1: yes, the second writer cannot start from a copy that will go stale, if every writer takes the lock (my reasoning). Case 2: only sets an order; it does not say who wins (my reasoning). Case 3: yes, one worker holds the row at a time, and the next must read the status again (my reasoning). It covers the long gap, at the price of holding the lock through it.
- **On conflict:** The later worker does not get the lock and cannot begin. The page does not say whether it waits or gets an error.
- **Cost:** Limits concurrency: the optimistic page says this pattern 'assumes that the chance of session conflict is high and therefore limits the system's concurrency'. The Implicit Lock page adds: 'Not releasing locks won't corrupt your record data, but it will eventually bring productivity to a halt.'
- **Source:** https://martinfowler.com/eaaCatalog/pessimisticOfflineLock.html : 'It forces a business transaction to acquire a lock on a piece of data before it starts to use it, so that, most of the time, once you begin a business transaction you can be pretty sure you'll complete it without being bounced by concurrency control.'

#### Patterns of Enterprise Application Architecture, public catalog page (David Rice and Matt Foemmel, 05 March 2003): Coarse-Grained Lock

- **How it works:** One lock covers a group of related objects, such as a customer and its addresses. Nobody has to find and lock each member. The page does not say how the shared lock is stored.
- **On by default:** No.
- **Solves:** It widens the lock from one object to a group; it does not add a new way to handle the three cases. My reasoning: it moves away from what case 1 wants, since edits to different parts now collide.
- **On conflict:** Same as the optimistic or pessimistic lock it is built on. The page does not describe it separately.
- **Cost:** Members of the group can no longer be changed independently (my reasoning).
- **Source:** https://martinfowler.com/eaaCatalog/coarseGrainedLock.html : 'A Coarse-Grained Lock is a single lock that covers many objects. It not only simplifies the locking action itself but also frees you from having to load all the members of a group in order to lock them.'

#### Patterns of Enterprise Application Architecture, public catalog page (David Rice, 05 March 2003): Implicit Lock

- **How it works:** The framework or a shared base class takes the lock or checks the version, so a developer cannot forget it. The page's point is that one write that skips the scheme breaks the scheme for everyone.
- **On by default:** This pattern is itself the advice to make locking the default inside the framework.
- **Solves:** It makes another lock reliable; alone it solves none of the cases. It guards against the one unchecked write that brings back case 1.
- **On conflict:** Same as the lock it applies.
- **Cost:** Needs a shared framework layer. The page warns that without it 'such errors might go undetected by all of your test suites'.
- **Source:** https://martinfowler.com/eaaCatalog/implicitLock.html : 'failing to use a version count properly can result in unknowingly writing over someone's changes. Generally, if an item might be locked anywhere it must be locked everywhere.'

#### Patterns of Enterprise Application Architecture, public catalog page (Martin Fowler, 05 March 2003): Unit of Work

- **How it works:** An object keeps a list of what was changed, added and removed during a piece of work. At the end it works out what to write to the database. The page's one-line definition says it also coordinates 'the resolution of concurrency problems', but the page does not explain how.
- **On by default:** No statement on the page.
- **Solves:** The page claims none of the cases directly. It is the natural place to run a version check at the end (my reasoning). Whether it writes whole rows or only changed columns is not stated, so case 1 cannot be claimed.
- **On conflict:** Not stated on the page.
- **Cost:** Changes must be tracked for the length of the work.
- **Source:** https://martinfowler.com/eaaCatalog/unitOfWork.html : 'Maintains a list of objects affected by a business transaction and coordinates the writing out of changes and the resolution of concurrency problems.'

#### Patterns of Enterprise Application Architecture, public catalog pages (Martin Fowler, 05 March 2003): Active Record, Row Data Gateway, Data Mapper

- **How it works:** Active Record: one object wraps a row and holds both the data access and the business logic. Row Data Gateway: one object per row, with data access only. Data Mapper: a separate layer moves data between objects and tables. These patterns decide where the database code lives. I read the three pages in full: none mentions concurrency, locks, versions or lost updates.
- **On by default:** No protection is described.
- **Solves:** None of the three cases, by what the pages say. Any protection in an Active Record library is that library's addition, not part of the pattern as published here.
- **On conflict:** Not described. My reasoning: an object that saves its whole row from a stale copy loses the other write silently.
- **Cost:** None stated about concurrent writers.
- **Source:** https://martinfowler.com/eaaCatalog/activeRecord.html : 'An object that wraps a row in a database table or view, encapsulates the database access, and adds domain logic on that data.' ; https://martinfowler.com/eaaCatalog/rowDataGateway.html : 'An object that acts as a gateway to a single record in a data source. There is one instance per row.' ; https://martinfowler.com/eaaCatalog/dataMapper.html : 'A layer of mappers that moves data between objects and a database while keeping them independent of each other and the mapper itself.'

#### Designing Data-Intensive Applications, chapter 7 (Kleppmann), read only through a reader's public notes (page shows Apr 30, 2026): Atomic write operation

- **How it works:** The change is sent as one statement and the database computes the new value from the current one. The process does not read, change and write back. The notes give: UPDATE counters SET value = value + 1 WHERE key = 'foo'.
- **On by default:** No. The caller must write the update in this form.
- **Solves:** Case 1: a single statement that sets only one column does not carry a stale copy of the other (my reasoning; the notes give a counter, not two columns). Case 2: no, by itself the last write wins (my reasoning). Case 3: not without a condition on the old status; see compare-and-set.
- **On conflict:** Nothing is refused; both changes apply in turn.
- **Cost:** Works only when the change can be expressed in one statement. A value from a slow external call cannot be computed inside it, though it can be written by one (my reasoning).
- **Source:** Secondary source, a reader's notes, not the book: https://stevesuave.github.io/ddia-wiki-quartz/lost-updates : 'Atomic Write Operations: Many databases provide atomic update operations (e.g., UPDATE counters SET value = value + 1 WHERE key = 'foo').'

#### Designing Data-Intensive Applications, chapter 7, through a reader's public notes; mechanism from the PostgreSQL 19 manual: Explicit locking (SELECT ... FOR UPDATE)

- **How it works:** The transaction reads the row with SELECT ... FOR UPDATE, which locks it. Another transaction that wants to update or lock the row waits. PostgreSQL's manual says that, at its Read Committed level, the one that waited then locks and receives the updated version of the row.
- **On by default:** No. The query must ask for the lock.
- **Solves:** Cases 1 and 3 when the read, the decision and the write are all in one transaction. Case 2: only if the code applies the rule after it has the lock and the fresh row. It does not cover a gap outside the transaction; the final read-check-write must be done under the lock after the gap (my reasoning).
- **On conflict:** The second caller waits, then sees the new row.
- **Cost:** A held row lock and waiting. Holding it through a call of several seconds needs a transaction open that long; Fowler's Pessimistic Offline Lock page says 'transaction systems aren't geared to work with long transactions'.
- **Source:** Secondary: https://stevesuave.github.io/ddia-wiki-quartz/lost-updates : 'Explicit Locking: The application can explicitly lock objects that are going to be updated (e.g., using SELECT ... FOR UPDATE).' Primary: https://www.postgresql.org/docs/current/transaction-iso.html (PostgreSQL 19, section 13.2.1): 'In the case of SELECT FOR UPDATE and SELECT FOR SHARE, this means it is the updated version of the row that is locked and returned to the client.'

#### Hermitage, Martin Kleppmann's own isolation test suite (master branch), started as background research for his book; PostgreSQL 19 manual: Automatic detection of lost updates by the database

- **How it works:** Both transactions read and write at the 'repeatable read' isolation level. If one updates a row the other has changed since it began, the database aborts the later one. Hermitage shows two sessions that each run 'select * from test where id = 1' and then 'update test set value = 11 where id = 1'. At PostgreSQL's 'read committed' level the first update is overwritten; at 'repeatable read' the second session gets an error.
- **On by default:** No at 'read committed': Hermitage says it 'does not prevent Lost Update'. The transaction must ask for 'repeatable read' or stricter.
- **Solves:** Cases 1 and 3 when the read and the write share one transaction; it works per row, so edits to different columns also clash (my reasoning from the documented rule). Case 2: detects, does not choose. It does not help when the read happened in an earlier transaction, which is the gap in the question (my reasoning).
- **On conflict:** The transaction fails with 'ERROR:  could not serialize access due to concurrent update'.
- **Cost:** A retry of the whole transaction. The manual: 'Applications using this level must be prepared to retry transactions due to serialization failures.'
- **Source:** https://github.com/ept/hermitage/blob/master/postgres.md : 'Postgres "read committed" does not prevent Lost Update (P4)' and 'Postgres "repeatable read" prevents Lost Update (P4)'. https://www.postgresql.org/docs/current/transaction-iso.html (PostgreSQL 19, section 13.2.2): 'But if the first updater commits (and actually updated or deleted the row, not just locked it) then the repeatable read transaction will be rolled back with the message ERROR: could not serialize access due to concurrent update'

#### Kleppmann, Distributed Systems lecture notes, University of Cambridge, 2021/22; PostgreSQL 19 manual for the SQL behaviour: Compare-and-set (the notes call it compare-and-swap, CAS)

- **How it works:** The write carries the old value and is applied only if the current value still equals it: CAS(x, oldValue, newValue). In SQL the same idea is a condition on the old value in the WHERE clause, for example UPDATE t SET status = 'started' WHERE id = 1 AND status = 'queued' (my example, not from the source). PostgreSQL's manual says that at Read Committed a second updater waits for the first, then checks the WHERE clause again against the new row.
- **On by default:** No. Each write must state its expected old value.
- **Solves:** Case 3: yes, this is the closest fit; the second worker no longer finds 'queued', and a completion no longer finds the state it expects. Case 1: yes if only the one column is compared and written. Case 2: only if the condition states the business rule, such as 'the title is still the generated one'; comparing values alone does not rank the writers. No lock is held through the gap. (The case mapping is my reasoning.)
- **On conflict:** The notes' algorithm returns false. In SQL no row matches, so the caller must look at the number of rows changed (my reasoning); if it does not look, the loss is silent.
- **Cost:** The caller must check the result and decide what to do. Comparing a plain value misses a change that went away and came back (my reasoning). By a search summary of the book, which I could not check, some databases evaluate the condition on an old snapshot, so it must be checked per database.
- **Source:** https://www.cl.cam.ac.uk/teaching/2122/ConcDisSys/dist-sys-notes.pdf page 74: 'In some applications, we want to be more careful and overwrite a value only if it has not been concurrently modified by another node. This can be achieved with an atomic compare-and-swap (CAS) operation.' https://www.postgresql.org/docs/current/transaction-iso.html (PostgreSQL 19, section 13.2.1): 'The search condition of the command (the WHERE clause) is re-evaluated to see if the updated version of the row still matches the search condition.'

#### Kleppmann, Distributed Systems lecture notes, University of Cambridge, 2021/22: Conflict resolution: last writer wins, keep both, or merge field by field

- **How it works:** Both writes are accepted and reconciled afterwards. 'Last writer wins' keeps the write with the greater timestamp and drops the other. A 'multi-value register' keeps all concurrent values for the application to merge later. A map with a timestamp per key sends each change as (set, timestamp, key, value), so changes to different keys both survive. The notes' example is a calendar entry: one device changes the title, another the time, and the merged entry has both.
- **On by default:** Not applicable; the notes describe algorithms for data copied to several nodes, not for one row in one database.
- **Solves:** Case 1: yes with the per-key map; the notes' example is exactly two different fields. With whole-object last writer wins, no: the title edit is discarded. Case 2: last writer wins goes by timestamp, not by a business rule, so no; keeping both values lets the application choose. Case 3: no, both moves are accepted, so 'exactly one' is not guaranteed (my reasoning).
- **On conflict:** Last writer wins: silence, the lower timestamp is dropped. Multi-value: the reader gets several values.
- **Cost:** A timestamp per key, or vector clocks, which the notes say can become expensive with many clients. Last writer wins loses data by design.
- **Source:** https://www.cl.cam.ac.uk/teaching/2122/ConcDisSys/dist-sys-notes.pdf page 77: 'After the two devices synchronise, the update of the time is applied to both devices, while the update of the title is discarded.' and 'A more refined approach might merge the updates to the time and the title, as shown on Slide 143.' Page 51: 'This approach is simple to work with, but it does imply data loss when multiple updates are performed concurrently.'

#### Martin Kleppmann's blog, 'How to do distributed locking', 8 February 2016: Fencing token (a rising number that makes a lock with a timeout safe)

- **How it works:** A lock that expires can run out while its holder is paused, and the holder then writes anyway. So the lock service gives a higher number each time the lock is taken, and every write carries that number. The storage refuses a write whose number is lower than one it has already seen. In the post, token 33 is rejected after token 34 has been processed.
- **On by default:** No. The post says the storage must check the token itself, and that the Redlock algorithm has no way to produce one.
- **Solves:** It repairs the lock approach for a long gap, so it helps cases 1 and 3 where a timed lock is used. Case 2: no, it favours the later lock holder, not a business rule (my reasoning).
- **On conflict:** The storage rejects the late write. The post names no error.
- **Cost:** A strictly rising counter, a stored 'highest token seen', and a check on every write.
- **Source:** https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html : 'you need to include a fencing token with every write request to the storage service' and 'Note this requires the storage server to take an active role in checking tokens, and rejecting any writes on which the token has gone backwards.' On the plain lock: 'the code above is fundamentally unsafe, no matter what lock service you use.'

#### Vaughn Vernon, Effective Aggregate Design, Part I and Part III (2011): Version number on the aggregate root (optimistic concurrency)

- **How it works:** An aggregate is a group of objects saved as one unit through one root object. The root carries a version, which goes up on change and is checked before saving. In the paper's example Bill and Joe both open a product at version 1; Bill saves and it becomes 2; Joe's save fails. A footnote gives Hibernate as a tool that works this way. Part III has an example with a version on each entity, where the root's version is bumped only when its status changes.
- **On by default:** No. The persistence tool must be set up for it.
- **Solves:** Case 1: no write is lost, but unrelated edits are refused; Joe's change had nothing to do with Bill's. Case 2: the clash is detected, not decided (my reasoning). Case 3: yes, the second mover's version is stale; Part III ties the status rule to the root's version. The version read can be carried across a long gap (my reasoning).
- **On conflict:** The stale save is rejected and the commit fails. Part II describes retrying by message redelivery 'until consistency is achieved, or until a retry limit is' reached.
- **Cost:** A version column, a retry path, and false conflicts. With many users the paper calls failing all but one request 'completely unacceptable'.
- **Source:** https://www.dddcommunity.org/wp-content/uploads/files/pdf_articles/Vernon_2011_1.pdf page 2: 'Objects carry a version number that is incremented when changes are made and checked before they are saved to the database. If the version on the persisted object is greater than the version on the client's copy, the client's is considered stale and updates are rejected.' https://www.dddcommunity.org/wp-content/uploads/files/pdf_articles/Vernon_2011_3.pdf page 2: 'This is workable because the changing status invariant is managed on the BacklogItem root entity.' (Line-break hyphens joined.)

#### Vaughn Vernon, Effective Aggregate Design, Part I and II (2011); Eric Evans, DDD Reference (2015-03); Martin Fowler, DDD_Aggregate: Small aggregates, one aggregate per transaction

- **How it works:** Data that has no shared rule is split into separate aggregates, each with its own version, so unrelated edits do not collide. Each request runs one command on one aggregate in one transaction. Changes to other aggregates follow later, in their own transactions. The paper also mentions another way out: set Hibernate's optimistic-lock option to false for a collection with no shared rule, so its changes do not raise the root's version.
- **On by default:** It is a design rule. Vernon calls it 'a rule of thumb' that 'should be the goal in most cases'.
- **Solves:** Case 1: yes when the two values are put in different aggregates, or left out of the version check, because they share no rule. Case 2: no. Case 3: it keeps the status and its rule in one place, where the version check does the work. (Mapping is my reasoning.)
- **On conflict:** Fewer conflicts; those left behave as in the version check.
- **Cost:** More pieces, and other aggregates are up to date only after a delay. Vernon notes the smaller aggregates 'are less convenient from the perspective of client consumption'.
- **Source:** https://www.dddcommunity.org/wp-content/uploads/files/pdf_articles/Vernon_2011_1.pdf page 4: 'And a properly designed bounded context modifies only one aggregate instance per transaction in all cases.' https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf page 16: 'Within an aggregate boundary, apply consistency rules synchronously. Across boundaries, handle updates asynchronously.' https://martinfowler.com/bliki/DDD_Aggregate.html : 'Transactions should not cross aggregate boundaries.'

#### Greg Young, CQRS Documents (2010); KurrentDB (formerly EventStoreDB) Node.js client docs v1.0; Microsoft Azure Architecture Center, Event Sourcing (ms.date 2026-03-27): Expected version on append (event-sourced store)

- **How it works:** The store keeps a list of events per entity and only adds to it. The writer notes the version it read and sends it with the new events. Young's pseudo-code, in one transaction: 'version = SELECT version from aggregates where AggregateId = ...', 'if expectedversion != version raise concurrency problem', then insert the events and update the version. In KurrentDB the call is client.appendToStream("order-stream", event, { streamState: revision }) (the docs' sample omits the colon after streamState).
- **On by default:** In KurrentDB the caller chooses: 'any' means 'No concurrency check'; 'no_stream', 'stream_exists' or a number turn a check on. I did not verify what happens when the option is left out.
- **Solves:** Case 1: earlier data is not overwritten, since events are only added, but a concurrent change to another field still fails the version check. Case 2: detects; the reload lets the code apply the rule. Case 3: yes, only one append for a given version succeeds. The version can be carried across a long gap. (Mapping is my reasoning.)
- **On conflict:** Young: a concurrency exception. KurrentDB: 'an exception will be thrown'. Azure: 'the handler reloads the entity, reevaluates, and retries'.
- **Cost:** A different way of storing data: Azure says it 'changes how you store data, handle concurrency, evolve schemas, and query state' and is 'costly to migrate to or from'. Plus a reload-and-retry loop.
- **Source:** https://cqrs.files.wordpress.com/2010/11/cqrs_documents.pdf page 43: 'It will then attempt to do an optimistic concurrency test on the data coming in if the expected version does not match the actual version it will raise a concurrency exception.' https://docs.kurrent.io/clients/node/v1.0/appending-events.html : 'When you save it back, you can determine if somebody else has modified the record in the meantime.' https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing : 'Event stores address this scenario by using optimistic concurrency control and reject an append if the stream changed since it was read.'

#### HTTP Semantics, RFC 9110 (sections 8.8.3, 13.1.1, 13.1.4, 15.5.13); RFC 6585 section 3 (April 2012): Conditional request: ETag with If-Match

- **How it works:** The server returns an ETag, a tag for the current state of the resource. The client sends it back with the change, as in If-Match: "xyzzy". The server must compare it before running the method, and must not run it if the tag no longer matches. If-Unmodified-Since does the same with a date when there is no ETag.
- **On by default:** No for the client, which must send the header. A server can require it by answering 428 Precondition Required to a request without it.
- **Solves:** The same as a version check, with the version held by the client across any gap. Case 1: no lost write, but a change to another field of the same resource is refused too, unless each field is its own resource (my reasoning). Case 2: detects only. Case 3: yes for a move made through the API; the RFC warns that for state-like resources the server should be strict and send 412 every time.
- **On conflict:** 412 Precondition Failed; the server MAY answer that way. It MAY instead answer 2xx if the change appears to be already applied.
- **Cost:** A tag per resource, a client that keeps it, and a re-read and retry after 412. The check and the write must still be atomic in the server's own storage (my reasoning).
- **Source:** https://www.rfc-editor.org/rfc/rfc9110.txt section 13.1.1: 'If-Match is most often used with state-changing methods (e.g., POST, PUT, DELETE) to prevent accidental overwrites when multiple user agents might be acting in parallel on the same resource (i.e., to prevent the "lost update" problem).' and 'An origin server that evaluates an If-Match condition MUST NOT perform the requested method if the condition evaluates to false.' https://www.rfc-editor.org/rfc/rfc6585.txt section 3: 'By requiring requests to be conditional, the server can assure that clients are working with the correct copies.'

#### Greg Young, CQRS Documents (2010); Udi Dahan, Clarified CQRS (9 December 2009); Microsoft Azure Architecture Center, CQRS (ms.date 2025-02-20): Task-based (intent-revealing) command

- **How it works:** The caller sends a named operation with only the data it needs, instead of sending the whole record back. Young's examples are 'Complete a Sale' and 'Approve a Purchase Order'. Azure's example is 'Book hotel room' instead of 'Set ReservationStatus to Reserved'. The server knows what was meant and can check the rule for that one action. 'Rename' is not an example I found in these texts.
- **On by default:** No. The interface has to be designed this way. Young also says CQRS itself does not require it.
- **Solves:** Case 1: removes much of the cause, since a command does not carry the other fields; the handler must still not save a whole stale row (my reasoning). Azure's own sample handler does find, change, save, with no version check shown. Case 2: gives the server what it needs, because 'user renames' and 'generator proposes' become different commands; the rule still has to be written and enforced (my reasoning). Case 3: names the move, but needs a version or old-status check for 'exactly one' (my reasoning).
- **On conflict:** The server can refuse the single command and name the business reason. Nothing is refused automatically.
- **Cost:** More operations to write in place of one generic save.
- **Source:** https://udidahan.com/2009/12/09/clarified-cqrs/ : 'As we get larger entities with more fields on them, we also get more actors working with those same entities, and the higher the likelihood that something will touch some attribute of them at any given time, increasing the number of concurrency conflicts. If only there was some way for our users to provide us with the right level of granularity and intent when modifying data. That's what commands are all about.' https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs : 'Commands can include enough granularity to prevent conflicts, and the system can resolve any conflicts that occur within the command logic.' https://cqrs.files.wordpress.com/2010/11/cqrs_documents.pdf page 11: 'By telling the Application Server what the user would like to do, it is possible to know the intention of the user.'

#### Microsoft patterns & practices, CQRS Journey, Reference 4: A CQRS and ES Deep Dive (archived docs): Version number carried inside the command

- **How it works:** The data shown to the user includes the aggregate's version. The command sent back carries that version. The write side compares it with the current one and refuses the change if they differ. It is the If-Match idea inside a message.
- **On by default:** No. The version must be added to the read data and to the command.
- **Solves:** Case 1: no lost write, but unrelated changes are refused. Case 2: detects only. Case 3: yes, for one winner per version. It fits a long gap and a queue, since the version travels with the command. (Mapping is my reasoning.)
- **On conflict:** The write side 'can raise a concurrency error and reject the change'.
- **Cost:** A version in every read and command, and a path for the refused command.
- **Source:** https://learn.microsoft.com/en-us/previous-versions/msp-n-p/jj591577(v=pandp.10) : 'The write model can compare the version number in the command with the current version number of the aggregate and, if they are different, it can raise a concurrency error and reject the change.'

#### Microsoft patterns & practices, CQRS Journey, Reference 4 (archived docs): One queue per aggregate (process commands in turn)

- **How it works:** Commands for one aggregate go through a queue to its single in-memory instance. They run one after another, so two never work on the same state at once.
- **On by default:** No. The system must arrange the delivery.
- **Solves:** Cases 1 and 3: yes while only one instance of the aggregate exists, since each command sees the result of the one before it. Case 2: gives an order, not a winner; the handler must apply the rule. (Mapping is my reasoning.)
- **On conflict:** No clash occurs; the later command waits its turn and is judged against the new state (my reasoning).
- **Cost:** Throughput: a slow step inside one command holds up the rest of that queue (my reasoning). With several instances the text goes back to version numbers.
- **Source:** https://learn.microsoft.com/en-us/previous-versions/msp-n-p/jj591577(v=pandp.10) : 'By arranging for the system to deliver commands to the aggregate instance through a queue, you can ensure that the aggregate processes the commands sequentially.'

#### Udi Dahan, Clarified CQRS (9 December 2009) and Race Conditions Don't Exist (31 August 2010); author's opinion pieces: Write the business rule so arrival order does not matter

- **How it works:** Dahan argues that if the result depends on which command came a moment earlier, the requirement is wrong. The rule should give the same result in either order. In his example a customer is marked 'preferred' while billing marks the same customer delinquent: if billing arrives second it should undo 'preferred', so the end is the same. For cancel against ship he lets both go through and adds a later step that decides on a refund. No SQL is involved.
- **On by default:** No. It is a question to ask about the requirement.
- **Solves:** Case 2: this is the only text here that addresses it directly: the winner comes from the rule, not from timing. Case 3: he would question the 'exactly one' requirement for some life cycles, which does not help where two workers must not both start a job (my reasoning). Case 1: not addressed.
- **On conflict:** Ideally none; both commands are accepted and a later step compensates.
- **Cost:** Work with the business side, and longer processes with follow-up steps. A commenter on the post disputes it with a shipping example where order does matter.
- **Source:** https://udidahan.com/2010/08/31/race-conditions-dont-exist/ : 'A microsecond difference in timing shouldn't make a difference to core business behaviors.' and 'Any time you see requirements that indicate a race condition, dig deeper.' https://udidahan.com/2009/12/09/clarified-cqrs/ : 'So, if the billing event arrived second, shouldn't that revert preferred customers to regular ones?'

Unverified in this family:

- The text of Patterns of Enterprise Application Architecture (chapters 5, 10, 11 and 16) was not opened. The catalog pages point to the ebook for details. So the book's own SQL for Optimistic Offline Lock (an UPDATE with the version in the WHERE clause and a check of the row count), its lock table for the pessimistic form, and how Unit of Work, Active Record or Data Mapper should use a version are unverified here.
- The text of Designing Data-Intensive Applications was not opened: O'Reilly returned 403, as did a Medium summary. The remedies are cited from a reader's notes, Kleppmann's own Cambridge lecture notes, his blog and his Hermitage tests. The notes list four remedies (atomic writes, explicit locking, automatic detection, compare-and-set). That the book lists conflict resolution as the fifth is supported only by university slides that cite the book as further reading (https://pl.cs.uni-kl.de/homepage/teaching/ss19/progdist/slides/11_transactions.pdf: 'Conflict-resolution strategies like with CRDTs').
- The book's warning that compare-and-set can fail when the database evaluates the condition on an old snapshot was seen only in a search engine's summary, not in the book.
- KurrentDB: the name of the exception thrown on a wrong expected version, and the behaviour when streamState is left out, were not found on the pages read. The Node.js client v1.0 page was read; I did not check whether a newer version exists.
- No text read uses 'rename' as its example command, and none describes a manual title winning over a generated one. The mapping of case 2 to commands is reasoning from Dahan's preferred-customer example.
- No SQL or tool was run. The PostgreSQL behaviour comes from its manual and from the Hermitage transcripts, whose PostgreSQL results were not re-run.
- Quotes from PDFs had line-break hyphens and spacing joined. The catalog pages contain stray hyphens in some words, which were not included in the quoted passages.

## The verdicts of the two readers on the sweeps

- **holds.** active-record / Rails 8.1.4.1 / Dirty tracking with partial updates
  - Shown by: guides/source/configuring.md:1241 at tag v8.1.4.1: "whether updates only set attributes that are dirty ... The default value is `true`." persistence.rb:914-944: _update_row uses _query_constraints_hash (primary key only) and create_or_update tests only `result != false`, so 0 rows is not an error. SQL example at active_record_querying.md, Pessimistic Locking section.
- **holds.** active-record / Rails 8.1.4.1 / Optimistic locking (lock_version, StaleObjectError)
  - Shown by: activerecord/lib/active_record/locking/optimistic.rb:92-129: `attribute_names << locking_column`, `self[locking_column] += 1`, `if affected_rows != 1 raise ActiveRecord::StaleObjectError`; :154-159 merges the loaded version into the WHERE. configuring.md:2282 maps the error to :conflict.
- **holds.** active-record / Rails 8.1.4.1 / Pessimistic locking (lock, lock!, with_lock)
  - Shown by: locking/pessimistic.rb:16-20 ("for update nowait"), 45-55 ("The block is called from within a transaction, the object is already locked"), 69-88 (raise on unsaved changes, then `reload(lock: lock)`), with_lock opens the transaction itself.
- **holds.** active-record / Rails 8.1.4.1 / update_all with a condition and its row count
  - Shown by: relation.rb: "Returns the number of rows affected" and "this method will not automatically update +updated_at+/+updated_on+ columns". relation.rb:618-629: the locking column is incremented only when `updates.is_a?(Hash)`; a SQL string skips it.
- **holds.** active-record / Rails 8.1.4.1 / update_column / update_columns
  - Shown by: persistence.rb:640-651: `update_constraints = _query_constraints_hash` ... `affected_rows == 1`. The lock_version part follows from optimistic.rb:154-159, which overrides that hash.
- **holds.** active-record / Rails 8.1.4.1 / enum status methods (no guard)
  - Shown by: enum.rb:309-311: `define_method("#{value_method_name}!") { update!(name => value) }`. No earlier state is compared.
- **holds.** active-record / Django 6.1.4 / Model.save() with no arguments writes every field
  - Shown by: docs/ref/models/instances.txt: "A value of ``None`` will perform an update on all fields." db/models/base.py:1084-1140: values are built for every non-key, non-generated field; when nothing was updated the code falls through to INSERT; :1223 `filtered = base_qs.filter(pk=pk_val)`.
- **holds.** active-record / Django 6.1.4 / save(update_fields=[...])
  - Shown by: instances.txt: "only the fields named in that list will be updated". base.py:1155-1158: `raise self.NotUpdated("Save with update_fields did not affect any rows.")`. The versionchanged 6.0 note in instances.txt says DatabaseError was raised before.
- **holds.** active-record / Django 6.1.4 / QuerySet.filter(...).update(...) with the row count
  - Shown by: docs/ref/models/querysets.txt: "returns the number of rows matched (which may not be equal to the number of rows updated if some rows already have the new value)" and "Using ``update()`` also prevents a race condition". The MySQL note says it may run a SELECT and then an UPDATE when filtering on related tables.
- **holds.** active-record / Django 6.1.4 / F() expressions
  - Shown by: docs/ref/models/expressions.txt:207-221: "the work of the first thread will be lost" and "it will only ever update the field based on the value of the field in the database". The refresh behaviour per database is in the section right after.
- **holds.** active-record / Django 6.1.4 / select_for_update()
  - What is true: Small correction to the side note on update_or_create(): it saves only the defaults and the self-filling fields when all of them are plain columns. Otherwise it falls back to a full `obj.save(using=self.db)` (query.py, the else branch near line 1137).
  - Shown by: querysets.txt:1945-2050: "will lock rows until the end of the transaction", DatabaseError for nowait, TransactionManagementError in autocommit mode, no effect on SQLite, and the TestCase warning. django/db/models/query.py:1109-1138.
- **holds.** active-record / Django 6.1.4 / Optimistic locking: none built in
  - Shown by: I reran the search on my own clone of tag 6.1.4 (commit 839abf0081a919cce3b73c11830df1a3482f2443): git grep -n -i 'optimistic\|lost update\|StaleObject' -- docs django/db django/contrib printed no lines and returned 1.
- **holds.** active-record / Laravel Eloquent v13.49.0 / Dirty attributes: save() writes only what changed
  - Shown by: Eloquent/Model.php:1562-1594: `$dirty = $this->getDirtyForUpdate(); if (count($dirty) > 0) { $this->setKeysForSaveQuery($query)->update($dirty); ...} return true;`. The affected count is dropped. Concerns/HasAttributes.php:2374-2400 (getDirty compares with the original values).
- **holds.** active-record / Laravel Eloquent v13.49.0 / where(...)->update([...]) with the count
  - Shown by: docs eloquent.md at commit e53aa7b: "The `update` method returns the number of affected rows" and the warning that model events will not be fired. Eloquent/Builder.php:1327-1330: `return $this->toBase()->update($this->addUpdatedAtColumn($values));`.
- **holds.** active-record / Laravel v13.49.0 / Pessimistic locking
  - Shown by: docs queries.md, Pessimistic Locking: all three quoted sentences are present, plus the balance example. eloquent.md:522-530 and Model.php:2220-2229 for refreshForUpdate (`lockForUpdate()`).
- **holds.** active-record / Laravel 13 cache / Atomic locks (Cache::lock)
  - Shown by: docs cache.md, Atomic Locks: "Lock acquired for 10 seconds...", LockTimeoutException after block(5), Cache::restoreLock with the owner token, and refresh() for "long-running operations".
- **holds.** active-record / Laravel v13.49.0 / Optimistic locking: none built in
  - Shown by: I reran git grep -n -i 'optimistic\|StaleModel\|lock_version\|StaleObject' -- src/Illuminate/Database on my own clone of v13.49.0 (commit c784622ee7ca60c909fe97bd02acbd26bc1df6ac): no lines, return code 1. In the docs I searched only eloquent.md, queries.md, cache.md, queues.md and mcp.md; the only hits were mcp.md:350-351.
- **holds.** active-record / PostgreSQL 19 docs / UPDATE re-checks its WHERE at READ COMMITTED
  - Shown by: https://www.postgresql.org/docs/current/transaction-iso.html (title: Documentation: 19): "The search condition of the command (the WHERE clause) is re-evaluated to see if the updated version of the row still matches the search condition." It also states "could not serialize access due to concurrent update" and that Read Committed is the default isolation level.
- **holds.** data-mapper / Hibernate 7.4.18 / Dirty checking with a full-column UPDATE by default
  - What is true: The callCount loss shown in Locking.adoc is for an attribute excluded from version checking, as the report says. It is not an example of an entity with no version at all.
  - Shown by: PersistenceContext.adoc:702: "By default, when you modify an entity, all columns but the identifier are being set during update." extras/pc-managed-state-update-example.sql sets description, name, price_cents and quantity WHERE id = ?. The advantages and the index downside are at lines 742-749.
- **holds.** data-mapper / Hibernate 7.4.18 / @DynamicUpdate
  - Shown by: DynamicUpdate.java: "only include columns which are actually being updated" and "there is a cost associated with generating the SQL at runtime". extras/pc-managed-state-dynamic-update-example.sql: `SET price_cents = ? WHERE id = ?`.
- **holds.** data-mapper / Jakarta Persistence 3.2 / Hibernate 7.4.18 / @Version with OptimisticLockException
  - Shown by: Jakarta spec 3.2: "always causes the transaction to be marked for rollback" and "preventing the loss of updates made by such intervening transactions". Interacting.adoc:319-320: "if no rows are updated--Hibernate infers ... and throws an `OptimisticLockException`" and "we must discard the current session". Locking.adoc:185 warns about lost updates on excluded properties.
- **holds.** data-mapper / Hibernate 7.4.18 / Versionless locking, OptimisticLockType.DIRTY
  - Shown by: extras/locking-optimistic-lock-type-dirty-update-example.sql: `SET city=? WHERE id=? and city=?`. Locking.adoc:291-293 asks for @DynamicUpdate and @SelectBeforeUpdate. SelectBeforeUpdate.java gave HTTP 404 at the tag for me too. OptimisticLocking.java documents the zero-rows error.
- **holds.** data-mapper / Hibernate 7.4.18 / Versionless locking, OptimisticLockType.ALL
  - Shown by: extras/locking-optimistic-lock-type-all-update-example.sql: WHERE id, city, country, created_on and "name". Locking.adoc:243: "a `StaleStateException` or an `OptimisticEntityLockException`".
- **holds.** data-mapper / Jakarta Persistence 3.2 / Hibernate 7.4.18 / merge() of a detached entity
  - Shown by: Jakarta spec: "the state of X is copied onto a pre-existing managed entity instance" and "there is no additional version checking done by the persistence provider runtime during the merge operation". Interacting.adoc, Controlling state retrieval during merge: Hibernate "first selects the current persistent state of the entity from the database". The write-back even under @DynamicUpdate stays an inference; nobody ran it.
- **holds.** data-mapper / Jakarta Persistence 3.2 / Hibernate 7.4.18 / Pessimistic LockModeType
  - Shown by: Jakarta spec 3.5.4.2: lock "retained until transaction T1 completes"; PessimisticLockException for transaction-level rollback, LockTimeoutException for statement-level rollback only; OptimisticLockException if the version check fails on an already loaded entity. Tuning.adoc:1056, 1080-1082 and 1103.
- **holds.** data-mapper / Jakarta Persistence 3.2 / Hibernate 7.4.18 / OPTIMISTIC and OPTIMISTIC_FORCE_INCREMENT
  - Shown by: Tuning.adoc lock mode table: OPTIMISTIC is "verified using a `select` to check the version when the transaction completes"; FORCE_INCREMENT uses an `update`. Below it: "It's never necessary to request an `OPTIMISTIC` lock on a modified entity".
- **holds.** data-mapper / Hibernate 7.4.18 / Jakarta Persistence 3.2 / Direct update query with a condition, and update versioned
  - What is true: One limit the entry leaves out: for a JOINED inheritance hierarchy "the update count returned by Hibernate might not be exactly the same as the number of rows affected in the database".
  - Shown by: querylanguage/Concepts.adoc:272-316: executeUpdate returns "the number of entity instances affected"; the default does not affect the @Version column; `update versioned` increments it. Jakarta spec: "Bulk update maps directly to a database update operation, bypassing optimistic locking checks".
- **holds.** data-mapper / SQLAlchemy 2.0.59 / Unit of work with a changed-column UPDATE
  - Shown by: lib/sqlalchemy/orm/persistence.py:480-502: a column is added only when is_equal(value, state.committed_state[...]) is not True; :947-953 raises StaleDataError when the matched count differs. session.py merge text: "is then copied to the target instance".
- **holds.** data-mapper / SQLAlchemy 2.0.59 / version_id_col with StaleDataError
  - What is true: The gap claim is true only with the entry's own condition. By default a commit expires loaded objects, so the next access re-reads the row and its new version (see missed).
  - Shown by: doc/build/orm/versioning.rst: "If zero rows match, that indicates our version of the data is stale"; line 78 UPDATE with version_id; the xmin and version_id_generator=False sections; "the feature only applies to the Session.flush() process".
- **holds.** data-mapper / SQLAlchemy 2.0.59 / with_for_update()
  - Shown by: lib/sqlalchemy/sql/selectable.py:4011-4076: nowait, read (FOR SHARE), skip_locked, and key_share ("will render ``FOR NO KEY UPDATE``, or if combined with ``read=True`` will render ``FOR KEY SHARE``"). The populate_existing advice is in orm/query.py.
- **holds in part.** data-mapper / SQLAlchemy 2.0.59 / update() with custom WHERE, and result.rowcount or RETURNING
  - What is true: The conditional UPDATE and RETURNING hold. The row count is documented for a Core connection, not for the ORM session the entry names. The cited page says: "An instance of this subclass is returned when a statement is invoked via the Connection.execute method. When using the ORM, the Session.execute method will normally **not** return this type of object, unless the given query uses only Core Table objects directly." The ORM update/delete guide (dml.rst) does not contain the word rowcount. So with Session.execute(), RETURNING is the documented way to see who won. In the code the raw result seems to be handed back (bulk_persistence.py:643), but I did not run it.
  - Shown by: doc/build/tutorial/data_update.rst:288-300 at rel_2_0_59 (role markup removed from the quote); grep for rowcount in doc/build/orm/queryguide/dml.rst: no lines.
- **holds.** data-mapper / SQLAlchemy 2.0.59 / SQL expression assigned to an attribute
  - Shown by: doc/build/orm/persistence_techniques.rst: "allows the value of a database column to be set to a SQL expression instead of a literal value. It's especially useful for atomic updates". persistence.py:486-494 routes such values into value_params.
- **holds.** data-mapper / EF Core / Change tracking at the property level
  - Shown by: core/change-tracking/index.md:53: "if only a single property value is modified, then a database update will change only that value". explicit-tracking.md:462-479: Update() puts the entity in Modified, and the debug output marks Name Modified. ASP.NET Core ef-rp/concurrency.md:48-54: "generally not practical in a web app", "Client Wins or Last in Wins".
- **holds.** data-mapper / EF Core / Row version as concurrency token
  - Shown by: core/saving/concurrency.md (ms.date 10/19/2022): `WHERE [PersonId] = @p1 AND [Version] = @p2`; zero rows makes SaveChanges throw DbUpdateConcurrencyException; application-managed GUID section; "should be avoided in most cases" on long transactions. npgsql.org/efcore/modeling/concurrency.html for xmin.
- **holds.** data-mapper / EF Core / Ordinary column as concurrency token
  - Shown by: core/saving/concurrency.md: "`Person.FirstName` and `Person.LastName` are set up as concurrency tokens". ConflictResolutionSample.cs changes PhoneNumber while a raw UPDATE changes FirstName, and catches DbUpdateConcurrencyException.
- **holds.** data-mapper / EF Core / EF6 / Resolving DbUpdateConcurrencyException
  - Shown by: core/saving/concurrency.md, Resolving concurrency conflicts: current, original and database values, and the four steps. ef6/saving/concurrency.md:20-84: Reload "is sometimes called database wins or store wins"; `entry.OriginalValues.SetValues(entry.GetDatabaseValues())` for client wins.
- **holds.** data-mapper / EF Core / ExecuteUpdate with Where and the affected count
  - Shown by: core/saving/execute-insert-update-delete.md:194-202: `.Where(b => b.Id == id && b.ConcurrencyToken == concurrencyToken).ExecuteUpdateAsync(...)`, then `if (numUpdated == 0) throw`; "they cannot automatically apply concurrency control"; relational providers only.
- **holds.** data-mapper / Doctrine ORM 3.8.0 / Unit of work with a changed-field UPDATE
  - Shown by: docs unitofwork.rst:117-121: "Only the fields that actually changed are updated." change-tracking-policies.rst: deferred implicit "is the default change tracking policy". BasicEntityPersister.php:509: `if ($versioned && ! $result)`.
- **holds.** data-mapper / Doctrine ORM 3.8.0 / #[Version] and an expected version on find() or lock()
  - Shown by: BasicEntityPersister.php:480-511: the version goes into $where, `version = version + 1` into $set, and OptimisticLockException::lockFailed is thrown on zero rows. transactions-and-concurrency.rst:252-355: rollback on conflict, expected version on find/lock, and the lost-update warning.
- **holds.** data-mapper / Doctrine ORM 3.8.0 / Pessimistic locking
  - Shown by: transactions-and-concurrency.rst:362-403: throws "if you attempt to acquire an pessimistic lock and no transaction is running"; the modes PESSIMISTIC_WRITE and PESSIMISTIC_READ on find, lock, refresh and setLockMode.
- **holds.** data-mapper / Doctrine ORM 3.8.0 / DQL UPDATE with WHERE
  - Shown by: dql-doctrine-query-language.rst, UPDATE queries: "bypass any locking scheme, events and do not increment the version column". batch-processing.rst: `$numUpdated = $q->execute()`.
- **holds.** data-mapper / PostgreSQL 19 docs / WHERE tested again after a wait
  - What is true: The point the report left open is settled: the same page says Read Committed is the default isolation level in PostgreSQL.
  - Shown by: https://www.postgresql.org/docs/current/transaction-iso.html: "If so, the second updater proceeds with its operation using the updated version of the row."
- **holds.** changesets-and-typescript / Ecto 3.15.0 / Changeset: Repo.update sends only the changes
  - Shown by: Ecto.Repo page: "Only the fields present in the changes part of the changeset are sent to the database" and "if there are no changes in the changeset, update/2 is a no-op" (the :force option changes that). Ecto.Changeset put_change text. ecto_sql v3.15.0 connection.ex:347-370: SET fields WHERE filters.
- **holds.** changesets-and-typescript / Ecto 3.15.0 / optimistic_lock/3 and StaleEntryError
  - Shown by: ecto v3.15.0 changeset.ex:3647-3668: `put_in(changeset.filters[field], current)`, with a Logger.warning when nil. repo/schema.ex:1113-1130: :allow_stale, :stale_error_field, else raise Ecto.StaleEntryError. adapters/sql.ex:1201-1202: num_rows 0 gives {:error, :stale}.
- **holds.** changesets-and-typescript / Ecto 3.15.0 / Repo.update_all with where and its count
  - Shown by: Ecto.Repo page, update_all/3: "returns a tuple containing the number of entries and any returned result as second element" and "will not update autogenerated fields like the updated_at columns".
- **holds.** changesets-and-typescript / Ecto 3.15.0 / lock in a query
  - Shown by: Ecto.Query page, lock/3: "SELECT ... FOR UPDATE or other, database-specific, locking clauses"; example `lock: "FOR SHARE NOWAIT"`.
- **holds.** changesets-and-typescript / Prisma ORM 8 / updateFirst / updateAll / updateAndCount with where
  - Shown by: https://www.prisma.io/docs/orm/fundamentals/writing-data: "returns null rather than throwing"; `fns.add(p.views, 1)` "adds one to the counter in the database, without reading the row first". The ORM client reference: "On PostgreSQL it counts every matched row."
- **holds.** changesets-and-typescript / Prisma ORM 7 / Hand-made version field
  - Shown by: v7 transactions page: "This section describes how to build your own optimistic concurrency control", with the seat example filtering on version and incrementing it. v7 client reference: "The database only executes these updates if the value in version is the same". GitHub API: prisma/orm issue 4988 "Optimistic Concurrency Control", closed 2024-12-13. That a mismatch gives P2025 is still an inference: the page ties P2025 only to a missing record.
- **holds.** changesets-and-typescript / Prisma ORM 8 and 7 / Transaction with isolation level and retry
  - Shown by: v8 transactions page: "READ COMMITTED on PostgreSQL", "40001 for a serialization failure ... 40P01 for a deadlock", RUNTIME.TRANSACTION_COMMIT_FAILED, "does not retry write conflicts for you". v7 page: P2034 and the advice against network requests in a transaction.
- **holds.** changesets-and-typescript / Prisma ORM 8 / Row locking methods
  - Shown by: ORM client reference, Row locking: "PostgreSQL only. Each method exists only when the contract requires its capability", ORM.LOCK_INCOMPATIBLE, and the queued-job example with skipLocked. SQL builder page: "SQLite has no row locks", "MySQL does not support row locks yet".
- **holds.** changesets-and-typescript / TypeORM 1.1.4 / save(): re-read, then write the columns that differ
  - Shown by: Now also run, not only read: typeorm 1.1.4 on in-memory sql.js. Two copies were read, the second changed only summary and was saved, then the first changed only title and was saved. TypeORM sent `UPDATE "doc" SET "title" = ?, "summary" = ?, "version" = 1 WHERE "id" = 1` with ["t1","s0"], and the other writer's summary went back to s0. save({id, title}) wrote only the title plus version. Code: SubjectChangedColumnsComputer.ts:42-70, SubjectExecutor.ts:583-597.
- **holds.** changesets-and-typescript / TypeORM 1.1.4 / update(criteria, partial)
  - Shown by: Repository API page: "Updates entities by entity id, ids or given conditions". UpdateResult.ts:20-24: "Not all drivers support this". Run on sql.js: update({id:1,status:'queued'},{status:'started'}) twice gave affected 1, then 0.
- **holds in part.** changesets-and-typescript / TypeORM 1.1.4 / @VersionColumn and setLock("optimistic")
  - What is true: The read-time check, the missing version in the save's WHERE and the getMany contradiction all hold. The claim "The counter itself then goes up without help" is false for a stale full entity. The version is compared like any other column (`// column.isVersion ||` is commented out), and `version + 1` is added only when version is not already in the SET. In my run the row was at version 3; saving a full copy read at version 1 sent `"version" = 1` and left the row at version 1. So a stale save moves the counter back, and a later optimistic read with the old number would pass. save() with a partial object, or update(), does raise it.
  - Shown by: SubjectChangedColumnsComputer.ts:43-51; UpdateQueryBuilder.ts:682-692 (`updatedColumns.indexOf(metadata.versionColumn) === -1`); SelectQueryBuilder.ts:1706-1735 and 1762-1764, tag 1.1.4. Run on typeorm 1.1.4 with sql.js: after stale save { title: 't1', summary: 's0', version: 1 }.
- **holds.** changesets-and-typescript / TypeORM 1.1.4 / Pessimistic setLock and setOnLocked
  - Shown by: Select query builder page: "By default, the database will wait for the lock. You can control that behavior by using setOnLocked". SelectQueryBuilder.ts:3478-3485 throws PessimisticLockTransactionRequiredError without an active transaction.
- **holds.** changesets-and-typescript / MikroORM 7.2.16 / Unit of Work: flush writes changed fields only
  - Shown by: https://mikro-orm.io/docs/unit-of-work: "Only the fields that actually changed are updated." ChangeSetPersister.ts:479-498: nativeUpdate by primary key when there is no version and no check key.
- **holds.** changesets-and-typescript / MikroORM 7.2.16 / Version property
  - Shown by: Transactions page: OptimisticLockError on mismatch, rollback, lockVersion on findOne, and numbers preferred over timestamps. ChangeSetPersister.ts:488-514 (version in the condition, skipped when null) and 578-586 (zero affected rows throws).
- **holds.** changesets-and-typescript / MikroORM 7.2.16 / concurrencyCheck on chosen properties
  - What is true: Small correction: "refused before any SQL" is true for a single entity. When several entities are flushed as a batch, a checking SELECT (checkOptimisticLocks) runs first. Also, every marked property goes into the WHERE, not only the changed one.
  - Shown by: ChangeSetPersister.ts:333-352 (`cond[key] = changeSet.originalEntity![key]`; throws when no marked key is in the payload) and :359. Docs: "without changing one of the concurrency fields, OptimisticLockError will be thrown".
- **holds.** changesets-and-typescript / MikroORM 7.2.16 / LockMode.PESSIMISTIC_*
  - Shown by: https://mikro-orm.io/docs/transactions, Pessimistic Locking: six modes in the table, "an open transaction is required. MikroORM will throw an Exception if ... no transaction is running".
- **holds.** changesets-and-typescript / MikroORM 7.2.16 / em.nativeUpdate
  - What is true: The point the report left open is settled: the returned number is the affected row count.
  - Shown by: EntityManager.ts at v7.2.16, nativeUpdate from line 2438: "Calling this has no side effects on the context (identity map)"; the method ends with `return res.affectedRows;`.
- **holds.** changesets-and-typescript / Drizzle 1.0.0-rc.6 / update().set(values): only the passed columns
  - Shown by: repos/drizzle/drizzle-orm/src/utils.ts:511-516; src/pg-core/dialect.ts:163-193; src/pg-core/query-builders/update.ts:70-82 (every key optional). toSQL() at the installed rc.6 for set({ title: 'a', summary: undefined }): `update "doc" set "title" = $1 where "doc"."id" = $2`.
- **holds.** changesets-and-typescript / Drizzle 1.0.0-rc.6 / update ... where(condition).returning()
  - Shown by: src/pg-core/query-builders/update.ts:583 and 621; prepare.ts:7-11; effect-postgres/session.ts:22-24; repos/effect/packages/sql/pg/src/PgConnection.ts:202-207. My toSQL() run gave the same SQL as the entry. The PostgreSQL 18 page has the quoted sentence.
- **holds.** changesets-and-typescript / Drizzle 1.0.0-rc.6 / select().for('update')
  - Shown by: src/pg-core/query-builders/select.ts:1074-1087 (for() only stores the clause, no transaction check); select.types.ts:171-187; dialect.ts:543-566; relations.ts:659-708 has no lock key. My toSQL() run: `... for update skip locked`.
- **holds.** changesets-and-typescript / Drizzle 1.0.0-rc.6 / No version tracking; $onUpdateFn can raise a counter
  - Shown by: git grep for optimistic, $version and versionColumn in drizzle-orm/src: only the Aurora DSQL files. column-builder.ts:351-364. My toSQL() run: `set "title" = $1, "version" = version + 1 where (("doc"."id" = $2) and ("doc"."version" = $3))`.
- **holds.** changesets-and-typescript / Drizzle 1.0.0-rc.6 / Isolation level; occ retry on Aurora DSQL only
  - Shown by: src/pg-core/session.ts:112-122 and 203-207; src/pg-core/async/dsql/session.ts:9-31: "The callback may be invoked several times, so it must be idempotent". The same option is in node-postgres/dsql and postgres-js/dsql, still DSQL only.
- **holds in part.** changesets-and-typescript / Effect 4.2.1 / SqlModel.makeRepository: update() writes every field
  - What is true: True for a model whose fields are plain schemas, which is the default. Not true that the caller must always send every column: that depends on how the model declares its update variant. update() writes exactly the keys of the encoded value (`Object.keys(segment.value)`, minus the id). With a field declared as Model.Field({ select, insert, update: Schema.optionalKey(Schema.String) }), repository.update({ id: 1, title: 'x' }) sent `update "docs" set "title" = ? where "id" = ? returning *`, with no summary. So case 1 can be solved inside the repository by the model's declaration. The rest holds: no place for a condition (only an optional soft-delete filter `is null` is added to the WHERE), and a missing row is a defect in update() and silent in updateVoid().
  - Shown by: repos/effect/packages/effect/src/sql/SqlModel.ts:35-79 and 130-175; src/sql/Statement.ts:1095-1099. Two runs at the installed effect 4.2.1 with a stub connection and no database: the plain model failed with `Missing key at ["summary"]`; the optional-key model gave the SQL above.
- **holds.** changesets-and-typescript / Effect 4.2.1 / Model.Class: no version field
  - Shown by: src/schema/Model.ts:28-40 (six variants) and 647-652 (DateTimeUpdate uses DateTimeWithNow on insert and update). grep -i version over Model.ts, SqlModel.ts, SqlSchema.ts and SqlResolver.ts: no lines.
- **holds.** changesets-and-typescript / Effect 4.2.1 / Hand-written SQL: sql.update(partial), conditions, locks
  - Shown by: src/sql/Statement.ts:592-596 and 1095-1135; src/persistence/PersistedQueue.ts:1933-1947 (FOR UPDATE SKIP LOCKED); src/cluster/SqlRunnerStorage.ts:496 (pg_try_advisory_lock). A search for "for update" and "skip locked" finds only literal SQL in cluster, eventlog and persistence modules, none in src/sql.
- **holds.** changesets-and-typescript / Effect 4.2.1 / withTransaction with BeginTransaction and Effect.retry
  - Shown by: src/sql/SqlClient.ts:76-134: the retry text, the SerializationError / DeadlockError example and "Don't retry `ConnectionError`". src/Effect.ts:16341-16351: tx covers "transactional values (i.e. TxRef)".
- **holds.** changesets-and-typescript / Effect 4.2.1 / Differ and JsonPatch
  - Shown by: src/Differ.ts:29-34 (empty, diff, combine, patch); src/JsonPatch.ts:1-11; src/Schema.ts:18523. My run of JsonPatch.get gave [{"op":"replace","path":"/title","value":"b"}]. The files that use it are AgUiSchema, httpApiSwagger, OpenApiPatch and Schema, none under src/sql.
- **holds in part.** PostgreSQL 18 / PostgreSQL 18 / UPDATE that names only the changed columns (SET list)
  - What is true: The main claim holds: unnamed columns keep their value, and the second updater works on the new row version. The line "At READ COMMITTED there is no conflict to report: both statements return 'UPDATE 1'" is too broad. The cited UPDATE page names an exception on a partitioned table, when the other session changes the partition key: "session 2's UPDATE or DELETE will detect the row movement and raise a serialization failure error (which always returns with an SQLSTATE code '40001')." For a table that is not partitioned the same page confirms the report: "In the usual case where the table is not partitioned, or where there is no row movement, session 2 would have identified the newly updated row and carried out the UPDATE/DELETE on this new row version."
  - Shown by: https://www.postgresql.org/docs/18/sql-update.html: "Only the columns to be modified need be mentioned in the SET clause; columns not explicitly modified retain their previous values." Also https://www.postgresql.org/docs/18/transaction-iso.html (13.2.1) and src/backend/executor/README:367-372 at a5f50d90; both quotes found word for word.
- **holds.** PostgreSQL 18 / PostgreSQL 18 / Conditional UPDATE at READ COMMITTED (compare-and-set in one statement)
  - Shown by: https://www.postgresql.org/docs/18/transaction-iso.html (13.2.1): "The search condition of the command (the WHERE clause) is re-evaluated to see if the updated version of the row still matches the search condition." and "Read Committed is the default isolation level in PostgreSQL." src/test/isolation/expected/eval-plan-qual.out:27 at a5f50d90, permutation 'wy1 wy2 c1 c2 read': wy2 waits, then returns "(0 rows)", and checking stays at 1100. Recorded expected output; I did not run it.
- **holds.** PostgreSQL 18 / PostgreSQL 18 / Row count (command tag) and UPDATE ... RETURNING as the win/lose signal
  - Shown by: https://www.postgresql.org/docs/18/sql-update.html: "If count is 0, no rows were updated by the query (this is not considered an error)." The quotes from dml-returning.html (old/new, with the products example) and protocol-message-formats.html ("the tag is UPDATE rows") were also found word for word.
- **holds.** PostgreSQL 18 / PostgreSQL 18 / REPEATABLE READ isolation
  - Shown by: https://www.postgresql.org/docs/18/transaction-iso.html (13.2.2): "the repeatable read transaction will be rolled back with the message ERROR: could not serialize access due to concurrent update". The snapshot is taken "as of the start of the first non-transaction-control statement in the transaction". https://www.postgresql.org/docs/18/mvcc-serialization-failure-handling.html: "PostgreSQL does not offer an automatic retry facility". https://www.postgresql.org/docs/18/runtime-config-client.html, default_transaction_isolation: "The default is 'read committed'." That a read made before the transaction is not covered is the report's own deduction, marked as such, and it fits the snapshot sentence.
- **holds.** PostgreSQL 18 / PostgreSQL 18 / SERIALIZABLE isolation
  - Shown by: https://www.postgresql.org/docs/18/transaction-iso.html (13.2.3): "this isolation level works exactly the same as Repeatable Read except that it also monitors for conditions...", and the message "could not serialize access due to read/write dependencies among transactions". https://www.postgresql.org/docs/18/applevel-consistency.html: "This level of integrity protection using Serializable transactions does not yet extend to hot standby mode (Section 26.4) or logical replicas."
- **holds.** PostgreSQL 18 / PostgreSQL 18 / SELECT ... FOR UPDATE / FOR NO KEY UPDATE
  - Shown by: https://www.postgresql.org/docs/18/explicit-locking.html (13.3.2): "SELECT FOR UPDATE will wait for a concurrent transaction that has run any of those commands on the same row, and will then lock and return the updated row (or no row, if the row was deleted)." and "Row-level locks are released at transaction end or during savepoint rollback". The disk-write cost and the warning on long transactions are on the same page. The quote on a blocked transaction proceeding was found in applevel-consistency.html.
- **holds.** PostgreSQL 18 / PostgreSQL 18 / SELECT ... FOR SHARE
  - Shown by: https://www.postgresql.org/docs/18/explicit-locking.html (13.3.2): "A shared lock blocks other transactions from performing UPDATE, DELETE, SELECT FOR UPDATE or SELECT FOR NO KEY UPDATE on these rows, but it does not prevent them from performing SELECT FOR SHARE or SELECT FOR KEY SHARE." The upgrade deadlock is the report's deduction, marked as such; no page read states it.
- **holds.** PostgreSQL 18 / PostgreSQL 18 / NOWAIT and SKIP LOCKED
  - Shown by: https://www.postgresql.org/docs/18/sql-select.html: "With NOWAIT, the statement reports an error, rather than waiting, if a selected row cannot be locked immediately. With SKIP LOCKED, any selected rows that cannot be immediately locked are skipped." https://www.postgresql.org/docs/18/errcodes-appendix.html lists "55P03 lock_not_available". The report rightly says the pages do not tie that code to NOWAIT.
- **holds.** PostgreSQL 18 / PostgreSQL 18 / Deadlock detection and lock time limits
  - Shown by: https://www.postgresql.org/docs/18/explicit-locking.html (13.3.4): "PostgreSQL automatically detects deadlock situations and resolves them by aborting one of the transactions involved". https://www.postgresql.org/docs/18/runtime-config-locks.html: "The default is one second (1s)". https://www.postgresql.org/docs/18/runtime-config-client.html, under both lock_timeout and idle_in_transaction_session_timeout: "A value of zero (the default) disables the timeout."
- **holds.** PostgreSQL 18 / PostgreSQL 18 / Advisory locks
  - Shown by: https://www.postgresql.org/docs/18/explicit-locking.html (13.3.5): "the system does not enforce their use"; "Once acquired at session level, an advisory lock is held until explicitly released or the session ends"; "for each completed lock request there must be a corresponding unlock request". The pg_try_advisory_lock quote is in functions-admin.html, and the quote on locks not tied to one transaction is in mvcc-intro.html.
- **holds in part.** PostgreSQL 18 / PostgreSQL 18 / System column xmin used as a row version
  - What is true: The definition, the 32-bit warning and the freezing quote are all there, and the page does not present xmin as a lock token. One detail is too broad: "Two updates inside one transaction carry the same transaction ID." That is not so when a savepoint is used. The docs on subtransactions say: "If a subtransaction is assigned a non-virtual transaction ID, its transaction ID is referred to as a 'subxid'. Read-only subtransactions are not assigned subxids, but once they attempt to write, they will be assigned one." That a subxid is what then appears in xmin is my inference.
  - Shown by: https://www.postgresql.org/docs/18/ddl-system-columns.html: "The identity (transaction ID) of the inserting transaction for this row version." and "It is unwise, however, to depend on the uniqueness of transaction IDs over the long term (more than one billion transactions)." https://www.postgresql.org/docs/18/routine-vacuuming.html, freezing quote found. https://www.postgresql.org/docs/18/subxacts.html for the correction.
- **holds.** PostgreSQL 18 / PostgreSQL 18 (with ECMAScript Date as the client) / timestamptz column compared for equality as a version
  - Shown by: https://www.postgresql.org/docs/18/datatype-datetime.html, Table 8.9: "timestamp [ (p) ] with time zone 8 bytes ... 1 microsecond". src/include/datatype/timestamp.h:28-29 at a5f50d90: "stored as int64 values with units of microseconds". https://www.postgresql.org/docs/18/functions-datetime.html: "Since these functions return the start time of the current transaction, their values do not change during the transaction." https://tc39.es/ecma262/multipage/numbers-and-dates.html: "to millisecond precision (referred to as a finite time value)". The mismatch itself is a deduction, marked as such; no driver was checked.
- **holds.** Pattern literature / Patterns of Enterprise Application Architecture, catalog page / Optimistic Offline Lock
  - Shown by: https://martinfowler.com/eaaCatalog/optimisticOfflineLock.html: "Prevents conflicts between concurrent business transactions by detecting a conflict and rolling back the transaction." The two quoted sentences were found. The version number comes only from the secondary page https://herrera-ignacio.github.io/architect-handbook/legacy/design-patterns/offline-concurrency/optimistic-offline-lock/: "The most common implementation is to associate a version number with each record in your system." The book was not opened.
- **holds.** Pattern literature / Patterns of Enterprise Application Architecture, catalog page / Pessimistic Offline Lock
  - Shown by: https://martinfowler.com/eaaCatalog/pessimisticOfflineLock.html: "It forces a business transaction to acquire a lock on a piece of data before it starts to use it" and "The first approach to try is Optimistic Offline Lock." The cost quotes were found on the optimistic and Implicit Lock pages.
- **holds.** Pattern literature / Patterns of Enterprise Application Architecture, catalog page / Coarse-Grained Lock
  - Shown by: https://martinfowler.com/eaaCatalog/coarseGrainedLock.html: "A Coarse-Grained Lock is a single lock that covers many objects."
- **holds.** Pattern literature / Patterns of Enterprise Application Architecture, catalog page / Implicit Lock
  - Shown by: https://martinfowler.com/eaaCatalog/implicitLock.html: "failing to use a version count properly can result in unknowingly writing over someone's changes. Generally, if an item might be locked anywhere it must be locked everywhere."
- **holds.** Pattern literature / Patterns of Enterprise Application Architecture, catalog page / Unit of Work
  - Shown by: https://martinfowler.com/eaaCatalog/unitOfWork.html: "Maintains a list of objects affected by a business transaction and coordinates the writing out of changes and the resolution of concurrency problems." The page says only "it figures out everything that needs to be done to alter the database"; it does not say whether whole rows or changed columns are written, as the report states.
- **holds.** Pattern literature / Patterns of Enterprise Application Architecture, catalog pages / Active Record, Row Data Gateway, Data Mapper
  - Shown by: https://martinfowler.com/eaaCatalog/activeRecord.html, rowDataGateway.html and dataMapper.html: all three definitions found word for word. A search of the three page texts for "concurren", "lock", "version" and "lost" gave 0 matches each. This covers the short catalog pages only, not the book chapters.
- **holds.** Pattern literature / Designing Data-Intensive Applications, chapter 7, through a reader's notes / Atomic write operation
  - Shown by: https://stevesuave.github.io/ddia-wiki-quartz/lost-updates: "Atomic Write Operations: Many databases provide atomic update operations (e.g., UPDATE counters SET value = value + 1 WHERE key = 'foo')." This shows what the notes say, not what the book says; the report labels it as secondary.
- **holds.** Pattern literature / Designing Data-Intensive Applications notes; PostgreSQL 19 manual / Explicit locking (SELECT ... FOR UPDATE)
  - Shown by: https://www.postgresql.org/docs/current/transaction-iso.html (page header: PostgreSQL 19): "In the case of SELECT FOR UPDATE and SELECT FOR SHARE, this means it is the updated version of the row that is locked and returned to the client." The notes quote was found at https://stevesuave.github.io/ddia-wiki-quartz/lost-updates.
- **holds.** Pattern literature / Hermitage; PostgreSQL 19 manual / Automatic detection of lost updates by the database
  - Shown by: https://github.com/ept/hermitage/blob/master/postgres.md: "Postgres \"read committed\" does not prevent Lost Update (P4)" and "Postgres \"repeatable read\" prevents Lost Update (P4)". The report does not say how old these runs are: the file states "These tests were run with Postgres 9.3.5." The current manual (transaction-iso.html, 13.2.2) states the same rule, so the claim stands.
- **holds.** Pattern literature / Kleppmann, Distributed Systems lecture notes 2021/22; PostgreSQL 19 manual / Compare-and-set (compare-and-swap)
  - Shown by: https://www.cl.cam.ac.uk/teaching/2122/ConcDisSys/dist-sys-notes.pdf p. 74: "overwrite a value only if it has not been concurrently modified by another node. This can be achieved with an atomic compare-and-swap (CAS) operation." Slide 136 on that page sets "success := false" and returns it. The WHERE re-check was found in the PostgreSQL 19 manual, 13.2.1. The warning about databases that evaluate the condition on an old snapshot is unverified, as the report says; it does not apply to PostgreSQL at READ COMMITTED, by the same passage.
- **holds.** Pattern literature / Kleppmann, Distributed Systems lecture notes 2021/22 / Conflict resolution: last writer wins, keep both, or merge field by field
  - Shown by: https://www.cl.cam.ac.uk/teaching/2122/ConcDisSys/dist-sys-notes.pdf p. 77: "the update of the time is applied to both devices, while the update of the title is discarded." p. 78 on: "the final calendar entry reflects both the change to the title and the change to the time." p. 80, slide 144: "broadcast (set, t, k, v)". Two changes to the same key still resolve by last writer wins (slide 145 text).
- **holds.** Pattern literature / Martin Kleppmann's blog, 8 February 2016 / Fencing token
  - Shown by: https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html: "the storage server remembers that it has already processed a write with a higher token number (34), and so it rejects the request with token 33." On Redlock: "it does not have any facility for generating fencing tokens."
- **holds in part.** Pattern literature / Vaughn Vernon, Effective Aggregate Design, Parts I and III / Version number on the aggregate root
  - What is true: The mechanism, the Bill and Joe example and the rejected save hold. The claim "on by default: No. The persistence tool must be set up for it" is not in the paper, and the paper leans the other way. It says: "Persistence mechanisms are used in this general way to deal with concurrency. If you argue that the default concurrency configurations can be changed, reserve your verdict for a while longer." The footnote says only "Hibernate provides optimistic concurrency in this way." What a given tool does by default must be read in that tool's own docs.
  - Shown by: https://www.dddcommunity.org/wp-content/uploads/files/pdf_articles/Vernon_2011_1.pdf p. 2: "If the version on the persisted object is greater than the version on the client's copy, the client's is considered stale and updates are rejected." https://www.dddcommunity.org/wp-content/uploads/files/pdf_articles/Vernon_2011_3.pdf p. 2: "When the status is automatically altered (to done or back to committed) the root's version is bumped."
- **holds in part.** Pattern literature / Vernon, Parts I and II; Evans, DDD Reference; Fowler, DDD_Aggregate / Small aggregates, one aggregate per transaction
  - What is true: The rule and its quotes hold. The report offers Hibernate's optimistic-lock=false as "another way out" without saying that Part I then argues against it for that example: "What additional cost would there be in keeping the large cluster aggregate? The problem is that it could actually grow out of control." Part III is more open to it for a small, bounded collection: "this could also be a perfect time to tune the Hibernate mapping by setting optimistic-lock option to false."
  - Shown by: https://www.dddcommunity.org/wp-content/uploads/files/pdf_articles/Vernon_2011_1.pdf p. 4: "modifies only one aggregate instance per transaction in all cases." https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf printed p. 16 (PDF sheet 23): "Within an aggregate boundary, apply consistency rules synchronously." https://martinfowler.com/bliki/DDD_Aggregate.html: "Transactions should not cross aggregate boundaries."
- **holds.** Pattern literature / Greg Young, CQRS Documents; KurrentDB Node.js client; Azure Event Sourcing / Expected version on append (event-sourced store)
  - What is true: The report's open points can be closed from the client's source (master at 13ac30c8, not matched to the v1.0 docs). Left out, streamState means no check: "streamState = ANY", documented as "@defaultValue ANY". The error class is WrongExpectedVersionError. The throw depends on a setting: append.ts rejects with it only "if (this.throwOnAppendFailure)"; otherwise the code goes on past the rejection to build a next revision, so such a caller must inspect the result (my reading).
  - Shown by: https://cqrs.files.wordpress.com/2010/11/cqrs_documents.pdf p. 43: "if expectedversion != version raise concurrency problem". https://docs.kurrent.io/clients/node/v1.0/appending-events.html: "any - No concurrency check" and "If the stream isn't in that state, an exception will be thrown." https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing: "Upon rejection, the handler reloads the entity, reevaluates, and retries." https://github.com/kurrent-io/KurrentDB-Client-NodeJS/blob/13ac30c8935340c6a71696122d9a14f6b2bcdee1/packages/db-client/src/streams/appendToStream/index.ts and append.ts in the same folder.
- **holds.** Pattern literature / HTTP Semantics, RFC 9110; RFC 6585 / Conditional request: ETag with If-Match
  - Shown by: https://www.rfc-editor.org/rfc/rfc9110.txt 13.1.1: "An origin server that evaluates an If-Match condition MUST NOT perform the requested method if the condition evaluates to false." The optional 2xx answer matters for case 3: two workers that both send "started" could both be told it succeeded. The RFC's own words on this: "multiple user agents writing to a common resource as a semaphore (e.g., a nonatomic increment) are likely to collide and potentially lose important state transitions. For those kinds of resources, an origin server is better off being stringent in sending 412 for every failed precondition on an unsafe method." The RFC 6585 section 3 quote was found.
- **holds in part.** Pattern literature / Greg Young, CQRS Documents; Udi Dahan, Clarified CQRS; Azure CQRS / Task-based (intent-revealing) command
  - What is true: All quotes hold, and Azure's sample handler is as described: "var product = repository.Find(command.ProductId); ... product.RateProduct(...); repository.Save(product);", with no version check shown. The sentence "Young also says CQRS itself does not require it" has no source in the report, and I did not find it in the cited PDF, searching its text for "required", "requirement for", "not necessary" and "Task Based". Treat it as unverified.
  - Shown by: https://cqrs.files.wordpress.com/2010/11/cqrs_documents.pdf p. 11: "By telling the Application Server what the user would like to do, it is possible to know the intention of the user." https://udidahan.com/2009/12/09/clarified-cqrs/: "That's what commands are all about." https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs: "use the command 'Book hotel room' instead of 'Set ReservationStatus to Reserved.'"
- **holds.** Pattern literature / Microsoft patterns & practices, CQRS Journey, Reference 4 / Version number carried inside the command
  - Shown by: https://learn.microsoft.com/en-us/previous-versions/msp-n-p/jj591577(v=pandp.10): "The write model can compare the version number in the command with the current version number of the aggregate and, if they are different, it can raise a concurrency error and reject the change."
- **holds.** Pattern literature / Microsoft patterns & practices, CQRS Journey, Reference 4 / One queue per aggregate
  - Shown by: https://learn.microsoft.com/en-us/previous-versions/msp-n-p/jj591577(v=pandp.10): "By arranging for the system to deliver commands to the aggregate instance through a queue, you can ensure that the aggregate processes the commands sequentially." The condition is in the sentence before it: "If your system only has a single instance of an aggregate loaded into memory". For several instances the page says "you can use event sourcing and versioning."
- **holds in part.** Pattern literature / Udi Dahan, Clarified CQRS and Race Conditions Don't Exist / Write the business rule so arrival order does not matter
  - What is true: The quotes hold and the posts are opinion, as the report says. Two things are understated. First, Dahan's solution still checks the state during the process: "We just need to add some checks during shipping's long-running process to see if the order was cancelled, and then to cut the process short." So the rule does not replace a check at write time. Second, more than one commenter disputes it. Besides the shipping example, one writes: "You haven't eliminated the race condition, you have just moved it to a different point in time."
  - Shown by: https://udidahan.com/2010/08/31/race-conditions-dont-exist/: "A microsecond difference in timing shouldn't make a difference to core business behaviors." https://udidahan.com/2009/12/09/clarified-cqrs/: "So, if the billing event arrived second, shouldn't that revert preferred customers to regular ones?"

## Techniques the readers say the sweeps left out

- Effect 4.2.1, partial update variant (case 1): a model field declared as Model.Field({ select, insert, update: Schema.optionalKey(...) }) makes SqlModel's update() write only the keys the caller passes. Source: repos/effect/packages/effect/src/sql/Statement.ts:1095-1099 (SET is built from Object.keys of the record) and src/sql/SqlModel.ts:130-153. Shown by a run at the installed 4.2.1 with a stub connection: `update "docs" set "title" = ? where "id" = ? returning *`.

- Effect 4.2.1, SqlSchema.findOne over a conditional UPDATE ... RETURNING (cases 2 and 3): it turns zero rows into a typed NoSuchElementError, so a lost move cannot be ignored silently; findOneOption is the sibling to use when losing is normal. Source: repos/effect/packages/effect/src/sql/SqlSchema.ts:112-140 ("fails with `NoSuchElementError` when no rows are returned") and :157. Using it over an UPDATE is my application, though SqlModel's own update() is built that way (SqlModel.ts:130).

- Effect 4.2.1, cluster Entity (all three cases, and it can span the slow call without a transaction): requests are routed by id to the one runner responsible for that id, and an entity's handlers run with concurrency 1 by default. Source: repos/effect/packages/effect/src/cluster/Entity.ts:1-14 ("route each request to the runner responsible for that id") and src/cluster/internal/entityManager.ts:372 (`concurrency: options.concurrency ?? 1`). It protects only writers that go through the entity. Marked unstable. What happens while a shard moves between runners I did not check.

- Effect 4.2.1, EventLog (case 2, for replicated events, not for a plain table): a handler receives `conflicts`, the stored entries for the same event and primary key with a greater id, so the business rule can be applied in code. Source: repos/effect/packages/effect/src/eventlog/EventLog.ts:441-450 and src/eventlog/EventJournal.ts:100-125.

- Drizzle 1.0.0-rc.6, a SQL expression as a value in set() (case 2): the rule can sit in the SET, so the database decides from the current row. Source: repos/drizzle/drizzle-orm/src/pg-core/query-builders/update.ts:70-82 (a value may be SQL or a column). My toSQL() run: `update "doc" set "title" = case when "doc"."status" = 'manual' then "doc"."title" else $1 end where "doc"."id" = $2`. Unlike a WHERE, it always matches the row, so the count does not say who won.

- Drizzle 1.0.0-rc.6, insert ... onConflictDoUpdate with setWhere (cases 2 and 3 for an upsert): a guard on the update half. Source: repos/drizzle/drizzle-orm/src/pg-core/query-builders/insert.ts:329-333 and 531-550 (`do update set ... where ${config.setWhere}`). A TODO at line 331 says tests for it are still to be added.

- SQLAlchemy 2.0.59, expire_on_commit (all cases with a long gap): by default a commit expires every loaded object, so the next access re-reads the row. A version check after a gap that crosses a commit then compares with the fresh version, not the one first read, unless expire_on_commit=False or the old version is kept by hand. Source: doc/build/orm/session_basics.rst:670-676 at rel_2_0_59 ("when the instances are next accessed ... they receive the most recent state") and doc/build/orm/versioning.rst ("e.g. if one sets ``expire_on_commit=False``"). The effect on the version check is my inference from these two passages.

- Jakarta Persistence 3.2, extended persistence context (long gap): loaded entities stay managed across transactions, so the originally read version is kept without merge(). Source: https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2: "An EntityManager with an extended persistence context maintains its references to the entity objects after a transaction has committed. Those objects remain managed by the EntityManager, and they can be updated as managed objects between transactions."

- Rails 8.1.4.1, increment! / update_counters (case 2 when both changes must count): the database adds the difference. Source: activerecord/lib/active_record/persistence.rb:663-682 (`self.class.update_counters(id, attribute => change, touch: touch)`) and counter_cache.rb:120-125 (`SET comments_count = COALESCE(comments_count, 0) - 1`). The report covers this idea only for Django's F().

- Laravel, increment() with extra columns (the same case): `DB::table('users')->increment('votes', 1, ['name' => 'John'])`. Source: docs queries.md:1548-1560 at commit e53aa7b71f4c66be6412ee2f7c64c09819a607b6, and Query/Builder.php:4571-4587 at v13.49.0, which returns an int.

- Laravel, the WithoutOverlapping job middleware (all cases, between queued jobs, and it can span the slow call): "This can be helpful when a queued job is modifying a resource that should only be modified by one job at a time." By default it covers only jobs of the same class; expireAfter sets the lock's expiry. Source: docs queues.md:719-792 at the same commit. A web request that writes the row directly is not stopped.

- MikroORM 7.2, raw() assigned to a property (case 2 when the new value is computed from the old one): `ref.age = raw<number>(`age * 2`); await em.flush()` is documented as "Atomic updates via raw() helper". Source: https://mikro-orm.io/docs/entity-manager.

- TypeORM 1.1.4, repository.increment / decrement (the same case): `await repository.increment({ firstName: "Timber" }, "age", 3)`, "Increments some column by provided value of entities that match given options." Source: https://typeorm.io/docs/working-with-entity-manager/repository-api/.

- PostgreSQL, a limit of the conditional UPDATE every report relies on: the second look covers the updated row only. A WHERE that depends on other rows (a subquery on another table) can still decide on old data at READ COMMITTED. Source: https://www.postgresql.org/docs/current/transaction-iso.html: "it can see the effects of concurrent updating commands on the same rows it is trying to update, but it does not see effects of those commands on other rows in the database. This behavior makes Read Committed mode unsuitable for commands that involve complex search conditions". So the status or the 'set by hand' mark should be a column of the row being updated.

- PostgreSQL 18, BEFORE UPDATE row trigger as a guard inside the database (cases 2 and 3). A trigger can compare the old and new row and drop or refuse a forbidden move for every writer, including one that forgets the WHERE condition. Returning null is silent (the row is not counted); raising an error is loud. https://www.postgresql.org/docs/18/plpgsql-trigger.html: "Row-level triggers fired BEFORE can return null to signal the trigger manager to skip the rest of the operation for this row (i.e., subsequent triggers are not fired, and the INSERT/UPDATE/DELETE does not occur for this row)." https://www.postgresql.org/docs/18/trigger-definition.html: "In row-level triggers the WHEN condition can examine the old and/or new values of columns of the row." The reports mention such a trigger only as something that lowers the row count. Applying it to the cases is my reasoning.

- PostgreSQL 18, INSERT ... ON CONFLICT DO UPDATE ... WHERE (a conditional upsert). It matters when a writer saves by upsert: without a WHERE and with every column in SET, it overwrites like a full-row UPDATE (my reasoning); with a WHERE it is a conditional write. https://www.postgresql.org/docs/18/sql-insert.html: "Only rows for which this expression returns true will be updated, although all rows will be locked when the ON CONFLICT DO UPDATE action is taken." and "ON CONFLICT DO UPDATE guarantees an atomic INSERT or UPDATE outcome".

- PostgreSQL 18, MERGE with conditional WHEN branches (cases 2 and 3). At READ COMMITTED it re-checks its branches on the new row version, so a different branch than the first match may run. https://www.postgresql.org/docs/18/transaction-iso.html (13.2.1): "because MERGE can specify several actions and they can be conditional, the conditions for each action are re-evaluated on the updated version of the row, starting from the first action, even if the action that had originally matched appears later in the list of actions."

- PostgreSQL 18, partial unique index (next to case 3). It enforces 'at most one row in this state per parent' across rows, which a one-row conditional UPDATE cannot; the loser gets an error, not zero rows (the error is my reasoning, not quoted). https://www.postgresql.org/docs/18/indexes-partial.html, Example 11.3: "We wish to ensure that there is only one 'successful' entry for a given subject and target combination", with "CREATE UNIQUE INDEX tests_success_constraint ON tests (subject, target) WHERE success;".

- PostgreSQL 18, UPDATE fed by a locking subquery (case 3, claiming a batch of rows in one statement). The locks are taken and the status moved in the same statement, with no gap. https://www.postgresql.org/docs/18/sql-update.html shows "WITH exceeded_max_retries AS ( SELECT w.ctid FROM work_item AS w WHERE w.status = 'active' AND w.num_retries > 10 ORDER BY w.retry_timestamp FOR UPDATE LIMIT 5000 ) UPDATE work_item SET status = 'failed' ...". The reports cover the locking SELECT and SKIP LOCKED but not this combined form.

- HTTP PATCH (RFC 5789), optionally with JSON Merge Patch (RFC 7396): the HTTP form of 'send only what changed', which bears on case 1; the reports give only If-Match. https://www.rfc-editor.org/rfc/rfc5789.txt: "With PATCH, however, the enclosed entity contains a set of instructions describing how a resource currently residing on the origin server should be modified to produce a new version." https://www.rfc-editor.org/rfc/rfc7396.txt: the named member is replaced, "leaving the remaining content untouched." PATCH alone does not settle two writers of the same field; RFC 5789 says clients whose patch needs a known base "SHOULD use a conditional request such that the request will fail if the resource has been updated since the client last accessed the resource."

- CQRS Journey, Reference 4, the 'pessimistic' use of the version number: catch up on the events you missed before going on, instead of refusing the write. The report takes only the optimistic use from this page. https://learn.microsoft.com/en-us/previous-versions/msp-n-p/jj591577(v=pandp.10): "Pessimistic: Load all the events from the event stream that have a version number greater than the version of the current, in-memory, instance." (I read this sentence only as far as "the version of the current,"; the last words follow the wording of the optimistic line above it and are unverified.)

