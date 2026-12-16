# At most N active Runs per user in Postgres: how teams hold it

Research of 2026-12-16 for L5 and L8: four sweeps (Postgres docs and experts, job queues' source, team posts, theory), each pattern checked against its source by a second agent, then this synthesis.

## 1. Patterns found

| Pattern | Who uses it (source) | Exact under READ COMMITTED? | Cost | Finishing a job / worker crash |
|---|---|---|---|---|
| Per-user advisory lock (`pg_advisory_xact_lock`), then count, then insert | depesz prefers it (https://www.depesz.com/2021/01/08/how-to-limit-rows-to-at-most-n-per-category-fix/). GoodJob uses it (`lib/good_job/active_job_extensions/concurrency.rb:142-262`). PG docs 13.3.5 describe it. | Yes, under three conditions. The lock, the count and the insert are separate statements in one transaction. The count comes after the lock. Every path that makes a job active takes the same key. GoodJob's enqueue path releases the lock before its INSERT and goes over the limit (its `README.md:610-613` admits the race). | One user's requests wait in line. No extra rows or tables. | Nothing to release. A stuck `running` row counts until the repair job changes it. |
| Lock the user row `FOR NO KEY UPDATE`, then count, then insert | depesz 2021 (`FOR UPDATE` form). pgsql-general 2009 (https://www.postgresql.org/message-id/4A12FCB6.5020008%40archonet.com). PG docs 13.4.2 (https://www.postgresql.org/docs/current/applevel-consistency.html). DDIA ch.7 calls row locks "second-best". | Yes, under the same conditions, and the user row must exist. Use `NO KEY`, not `FOR UPDATE`: foreign-key checks take `KEY SHARE`, which `FOR UPDATE` blocks (docs 13.3.2). | Same waiting, and it also blocks other UPDATEs of that users row. | Same as above. |
| Counter column with `CHECK (active <= N)` | depesz 2020 (https://www.depesz.com/2020/11/24/how-to-limit-rows-to-at-most-n-per-category/). Pachot's Aurora benchmark has this shape: a CHECK, with no limit in the WHERE (https://dev.to/franckpachot/use-case-daily-limit-select-for-update-vs-update-returning-in-aurora-and-yugabytedb-142p). | Yes, as long as the counter equals the real number of active rows. | One busy row per user. Writes on every start and finish. A reconcile query to fix drift. | Decrement exactly once, in the same transaction as the status change. The repair job must decrement too. |
| Counter with a guarded `UPDATE … WHERE active < N` (0 rows means 429) | Solid Queue (`app/models/solid_queue/semaphore.rb:35-52,72-74`). PG docs 13.2.1 (WHERE re-checked after a lock wait). | Yes, under the same counter condition. Solid Queue frees capacity by expiry (default 3 min, `README.md:571`), and that knowingly lets the cap be exceeded. | Same as the CHECK counter. | Same. |
| SERIALIZABLE, retried on 40001 | PG docs 13.4.1. DDIA ch.7 names it first. Cybertec/Schönig 2021 (https://www.cybertec-postgresql.com/en/postgresql-constraints-over-multiple-rows/, read only from an archive copy). | Not under READ COMMITTED. Exact only if every writer that adds active jobs runs at SERIALIZABLE. | Aborts and retries of the whole transaction. Needs an index, or different users abort each other. | Nothing to release. |
| `LOCK TABLE jobs` | PG docs 13.4.2. Cybertec shows it and rejects it. | Yes. | Serializes all users and all worker updates. EXCLUSIVE mode also blocks autovacuum. | Nothing to release. |
| Partial unique index, cap of 1 | River (`006_bulk_unique.up.sql:30-33`). pg-boss (`src/plans.ts:1420-1470`). | Yes, but only for N = 1. | No busy row. | Changing the state frees the key. |
| **Slots**: unique `(user_id, slot) WHERE active` | DDIA ch.7, "Materializing conflicts". Ports & Grittner §2.2 (https://vldb.org/pvldb/vol5/p1850_danrkports_vldb2012.pdf). | Yes, at any isolation level. | A column with no business meaning. Up to N probes per request. Lowering N leaves high slots active. | Changing the state frees the slot. |
| Not exact | Unlocked count: GitLab (`lib/gitlab/ci/pipeline/chain/limit/active_jobs.rb:16`). Count, give back the excess: pg-boss (`src/manager.ts:2667-2710`). Cap when jobs are picked: Holistics. Redis set: Stripe gist. | No. | | |

Removed after verification:
- **Neon guide:** it limits requests per time window and does not count live rows.
- **Albe 2025:** the message is about unique ids, not about counts.
- **Oban Pro and River Pro:** closed source, and they limit running jobs, not admission.
- **Prisma post:** it is a guest post, not Prisma's own engineering.

## 2. What most teams converge on

Most sources do the same thing: they make one user's admissions run one at a time on a single object, then count the live rows in a new statement. That object is an advisory key or the user's row.
- Who: depesz, GoodJob's perform path, PG docs 13.4.2, the 2009 mailing-list thread, and DDIA's "second-best".
- Why: `jobs.status` stays the only source of truth. There is nothing to release or keep in sync, and a crash needs no extra step.
- Second most common: one counter row per user (Solid Queue, depesz 2020). It is used when `count(*)` costs too much.
- Theory sources (docs, DDIA, Cybertec) rank SERIALIZABLE first, but none of the libraries examined uses it.
- None of the six job libraries extends the unique index to N slots.

## 3. Our case

**Option A: advisory lock, then count.**
```sql
BEGIN;  -- READ COMMITTED
SELECT pg_advisory_xact_lock(hashtextextended('job-admission:' || $1::text, 0));
SELECT count(*) FROM jobs WHERE user_id = $1 AND status IN ('queued','running');
-- count >= N: ROLLBACK, typed 429
INSERT INTO messages ...; INSERT INTO jobs (..., status) VALUES (..., 'queued');
COMMIT;
```
- Run each statement as its own awaited call on the same Drizzle `tx`.
- Never put the lock and the count in one CTE or one `INSERT … SELECT`. That statement's snapshot is taken before the lock wait, so it misses the jobs committed meanwhile and the user goes over the limit.
- Stay at READ COMMITTED. REPEATABLE READ breaks it the same way.
- Any path that moves a job back to `queued`/`running` must take the same key.
- Add a partial index on `jobs(user_id) WHERE status IN ('queued','running')`.
- **Crash:** the stuck job keeps one of the N places until the repair job sets it to `failed`. That repair is a plain UPDATE and needs no lock, because it only lowers the count.

**Option B: guarded counter.**
```sql
UPDATE user_job_capacity SET active = active + 1
 WHERE user_id = $1 AND active < $N RETURNING active;   -- 0 rows: 429
INSERT INTO messages ...; INSERT INTO jobs ...;
-- finish and repair, as one statement:
WITH f AS (UPDATE jobs SET status = 'failed' WHERE id = $2
           AND status IN ('queued','running') RETURNING user_id)
UPDATE user_job_capacity c SET active = active - 1 FROM f WHERE c.user_id = f.user_id;
```
- Add `CHECK (active >= 0)`, so a double decrement shows up as an error instead of quietly raising the cap.
- **Crash:** the counter stays raised until the repair job runs the statement above.
- Any path that skips this statement makes the counter drift.
- A reconcile must lock the row, count and write as three separate statements. A one-statement reconcile can count one job too few (docs 13.2.1).

**Recommendation: Option A, with the advisory lock.**
- There is one source of truth, so nothing can drift and nothing needs releasing.
- A crash is handled by the repair job that has to exist anyway.
- The cost is that one user's requests wait in line, which is acceptable for about 11 at once.
- The advisory lock is better than the row lock because the users row stays free for other updates (depesz's reason).
- Choose B only if a measurement shows that `count(*)` costs too much.

**Where slots sit:** slots are a "materialized conflict", and they are exact. DDIA calls this a "last resort", because it is "hard and error-prone" and lets "a concurrency control mechanism leak into the application data model". Ports & Grittner accept a uniqueness constraint as valid at any isolation level. No library examined uses slots. The owner's rejection matches DDIA.

## 4. Open questions and unverified claims

- **Aurora:** it is unchecked whether SERIALIZABLE behaves as in standard PostgreSQL, and whether RDS Proxy pins connections with advisory locks.
- **Savepoints:** PG docs 13.3 say a lock taken after a savepoint is released when that savepoint is rolled back. The advisory-lock section does not mention savepoints.
- **Pachot's 2x speedup:** it was measured with one-statement transactions. Our admission holds the lock longer, so the gain should not be carried over.
- **Cybertec:** only one agent read it, from an archive copy. The others got 403.
- **Jepsen G2-item bug** (https://jepsen.io/analyses/postgresql-12.3): the page says it was patched in the August 2020 minor releases. The release notes were not read.
- **Repair re-queue:** if the repair job ever moves a job back to `queued`, it must also take the lock.
- **Closed source:** Oban Pro and River Pro internals were not read.