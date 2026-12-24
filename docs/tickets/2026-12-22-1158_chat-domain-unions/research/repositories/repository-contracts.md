# What a repository's create and update accept: the literature and the tools

The whole result of the workflow `repository-contracts-in-the-community`, ordered by the owner in
part 378 of `request.md` and kept at `L4.138`. Four `researcher`s at `opus high` swept one family
of sources each; a `researcher` at `opus high` mapped them onto the two options (the map).
947,868 tokens, 129 tool calls, 88 minutes. **The second reader that was to reopen every cited
source failed on a network error and returned nothing**, so the map was written with no verdict:
its author reopened the main quotes itself and marks with a dagger each cell it did not. **A
second reading was run afterwards and is the last section of this file** (kept at `L4.140`): it
refutes six of the map's claims, among them the ground of its safety argument, and stands over
the map where the two differ. Every statement is an agent's, not rerun by the main session. Paths are relative to the
repository root.

## The map: answer

You are right that this is an old question, and the community has two settled answers to it, not one. The first comes from the DDD books: the repository takes the whole object, both to add it and to save it, and Vernon's sample gets the id first (`productId = productRepository().nextIdentity()`), builds the `Product` with it, then calls `save(product)`. The second comes from the typed SQL tools you work beside, such as Drizzle, Kysely and Prisma: a create takes a "new record" type, where fields the tool or database can fill are optional, and an update takes the changed fields plus a filter. On who makes the id, both sides allow the application to make it before the row is written, and UUIDs are commonly made in application code; a caller may usually hand in its own id. So for the insert there is no single winner: a whole model with its id and a new-record value without one are both normal. For the update, saving the whole object is safe in the ORMs because they add something to it: they compare the object with what was loaded, or they check a version column, a number on the row that changes at every write. Plain save-the-object without either lets one writer silently put back an old value over another writer's change. "Only if the row is still in this status" is nowhere an argument of a save method in what was read; it is written as one more term of the filter, as in Prisma's `where: { id: user.id, version: user.version }`, and a miss shows as a count of 0, a null, an empty list or an error. For many records, a list on insert is common, but a list of updates where each has its own values and its own condition is rare: MikroORM does it internally with one array of conditions and one of values, while Drizzle's `bulkUpdate` matches by key columns only. Effect's own helper sits between your two options: its insert takes the model's insert type with the id and times already filled, and its update takes the model's whole update type and matches by id alone, with no place for a status guard. For your two options, the evidence backs "drafts and sets" clearly on the update side, because your chat row has two independent fields written by different flows and no version column. On the insert side it backs either form, so that half is a choice about where the id is made, not about safety. No second reader's verdicts reached me, so I reopened the main quotes at their sources myself; whatever I did not reopen is listed as unverified.

## The map: the contracts side by side

A dagger (†) marks a cell from the first reports that I did not reopen. Every other cell was read at its source on 2026-12-24.

| Tool or text | Create accepts | Id made by | Update accepts | Many at once | Answers |
|---|---|---|---|---|---|
| Vernon, IDDD samples (commit 9b27b117) | whole entity: `void save(Product aProduct)`, or `void add(Tenant aTenant)` | application, before the write: `nextIdentity()` returns `new ProductId(UUID.randomUUID()...)` | whole entity, `save` again; the Hibernate style adds a `<version column="concurrency_version">` | `saveAll(Collection<Product>)`, a loop, no condition per record | nothing (void) |
| Microsoft eShop (f75cb1d7) | whole entity: `Order Add(Order order)` | database sequence through EF: `.UseHiLo("orderseq")` | whole entity: `void Update(Order order)`; status is checked in the entity (`StatusChangeException(OrderStatus.Cancelled)`) | none in the contract | `Add`: the entity; `Update`: nothing |
| Spring Data JPA | whole entity, one `save` for both writes | provider or database, or the caller; with a caller-made id and no version field `save` cannot tell new from old by itself | whole entity, guarded by a version attribute; set + where through `@Modifying @Query`† | `saveAll(entities)` | the saved entity; a modifying query: a count† |
| Jakarta Persistence 3.2 / Hibernate 7.1 | whole entity: `void persist(Object entity)`; `Object insert(Object entity)` | either side; a generated UUID "is generated in Java code" | change the loaded entity ("there's no `update()` operation for a stateful session"); a bulk UPDATE exists, "bypassing optimistic locking checks" | `insertMultiple(List<?>)`, `updateMultiple(List<?>)` | persist: nothing; bulk UPDATE: a count† |
| EF Core | whole entity, key usually unset | tool or database "if a value isn't provided by the application" | tracked entity plus `WHERE [PersonId] = @p1 AND [Version] = @p2`; or `Where(...).ExecuteUpdateAsync(setters => setters.SetProperty(...))` | `AddRange`†; ExecuteUpdate calls "cannot be batched" | a count; the docs test `numUpdated == 0` |
| Rails 8.1 | plain fields† | database by default† | fields on a loaded record, guarded by `lock_version` (StaleObjectError); or `where(...).update_all(...)` | `Person.update(people.keys, people.values)`, one UPDATE per record | object†; `update_all`: a count |
| Django 6.1 | fields or an instance† | database, or the application for a UUID: "The database will not generate the UUID for you" | the instance's `save()`†; or `filter(...).update(...)` | `bulk_create(objs)`; `bulk_update(objs, fields)`, filtered by primary key only | `update`: rows matched |
| Prisma 7 | generated `UserCreateInput`† | database or Prisma, or the caller† | `update({ where, data })`; where takes one unique field plus "any number of additional unique and non-unique fields" | `createMany`; no per-record update found† | record, or P2025 if absent; the Many forms: `{ count }` |
| Prisma 8 | plain fields; "Passing an explicit id is accepted" | database, ORM or caller | `.where({ id }).updateFirst({ ... })` | `createAll`; no per-record update found† | "The updated row, or null if none matched" |
| TypeORM 1.1.4 | entity by `save` ("inserts, otherwise updates"), or fields by `insert` | column decorator or caller† | `save(entity)`, or `update(criteria, partialEntity)` | `save([...])`, no condition per record† | entity, or UpdateResult† |
| MikroORM 7.2.16 | new-record type or entity: `insert(name, data?: RequiredEntityData<Entity> \| Entity)` | database or application† | tracked entity plus version or `concurrencyCheck` fields; or `nativeUpdate(name, where, data)` | `insertMany`; a flush calls `nativeUpdateMany(entity, where[], data[])`, a condition per record | insert: primary key; nativeUpdate: a count; a stale row throws OptimisticLockError |
| Kysely 0.29.10 | new-record type: `createPerson(person: NewPerson)`, `NewPerson = Insertable<PersonTable>` | database, or caller | `updatePerson(id: number, updateWith: PersonUpdate)`: `.set(updateWith).where('id', '=', id)` | array on insert†; no per-record update found† | builder result, or rows with `returning`† |
| Drizzle 1.0.0-rc.6 (pinned) | `values(PgInsertValue \| PgInsertValue[])`, from the table's insert type | column default, `$defaultFn`, or caller | `.set(partial).where(condition)` | array on insert; `bulkUpdate(table, rows, { by })`, key match only, in another driver than the project's | driver result, or rows with `.returning()` |
| Effect 4.2.1 `makeRepository` (pinned) | insert variant, already made: `insert: S["insert"]["Type"]` | application, before the call (`Group.insert.makeEffect`), or database | whole update variant: `update: S["update"]["Type"]`, by id only | none; `makeResolvers` batches inserts, not updates; `sql.updateValues` is a raw fragment | stored model; the `Void` forms nothing; an update that misses is a defect |
| Diesel 2.4.1 | hand-written type: `#[derive(Insertable)] pub struct NewPost` | database, or caller† | `update(target).set(changes)` with a filter† | batch update by primary key: "You cannot call filter" | count or row, caller's pick† |
| SeaORM 2.0 | one `ActiveModel` for both writes† | database if unset† | "only include the Set attributes"; `update_many().set(..).filter(..)` | `insert_many`†; no per-record update found† | stored row†; `update_many`: UpdateResult |
| Ecto 3.15 | struct or changeset† | database or adapter† | a changeset, "the only mechanism for tracking dirty changes"; `update_all` for a query | `insert_all`, which leaves timestamps to the caller | StaleEntryError if the row is gone |
| sqlc 1.31.1 | generated `CreateAuthorParams` | database in the examples† | Params of the author's own UPDATE† | `:batchexec`, one parameter set per item | per query: row, count (`:execrows`) or nothing |
| jOOQ 3.21 | record with some fields set† | database in the example† | `executeUpdate(TableRecord<?> record, Condition condition)` | `batchUpdate(UpdatableRecord<?>... records)`, no condition | a count† |
| Exposed 1.6 | block of column values† | table class decides† | `Table.update({ condition }) { ... }`† | `BatchUpdateStatement.addBatch(id)`, by id only | "the number of updated rows" |

## The map: whole models

**Who does it this way**

- The DDD line and the classic ORMs. Vernon: `new Product(tenantId, productId, ...)`, then `save(product)` (ProductApplicationService.java:234-251, commit 9b27b117). Microsoft's eShop: `Order Add(Order order); void Update(Order order);`. Fowler: "you request to load or save whole aggregates" (martinfowler.com/bliki/DDD_Aggregate.html). Spring Data, JPA, Hibernate and EF Core take an entity on create.
- None of these shows `update(model, where)`. They show `save(model)` and keep the condition inside the object (its version) or inside its method (its status). So the update half of this option is closer to jOOQ's `executeUpdate(TableRecord<?> record, Condition condition)`, which writes a record under a condition. According to the first report, jOOQ still writes only the record's touched fields (not reopened).

**What they add to make it safe**

- **Change tracking:** the ORM remembers the loaded values and writes only what changed (EF Core, Hibernate, MikroORM).
- **A version column:** EF Core writes `WHERE [PersonId] = @p1 AND [Version] = @p2`. Rails throws StaleObjectError. MikroORM throws OptimisticLockError. Vernon's Hibernate mapping has `concurrency_version`.

**What they pay**

- With a caller-made id, one `save` for both writes cannot tell new from old. Spring: "Option 1 is not an option for entities that use manually assigned identifiers and no version attribute". Separate `insert` and `update` methods, as here, avoid this.
- A version check refuses any overlap, even when two writers touch different fields.
- Bulk statements step around the guard. Jakarta: "bypassing optimistic locking checks".

**What it would mean in this codebase**

- **Insert:** the id comes from the clock and random bytes, through a constructor default (repos/effect/packages/effect/src/schema/Model.ts:919-930). A factory that answers a whole model must therefore become an Effect, or be handed the id and time as arguments, which is Vernon's form.
- **Insert, relations:** some models hold a field that only a read fills. `UserMessage.run` is required on the select model (application/core/chat/domain/message/message.model.ts:41), so a new user message cannot be a whole `UserMessage` before its Run exists. The insert would need the model less `run`.
- **Update of a Run:** it works, and it is what the code does today. The factory answers a whole next Run and the where holds the status it was read in (use-cases/reply-to-message.use-case.ts:79-81).
- **Update of a chat:** it is unsafe as the table stands. A rename writes `title` (controllers/user-chat-controller.ts:113-115), and a finished reply writes `context` (use-cases/reply-to-message.use-case.ts:131-136). A whole-chat write from either would put back the other's old value. `chats` has no version column (kernel/data/chat/chat.table.ts). The project's rule `update-writes-only-what-it-changes` allows a whole write only under a guard on each field a rival moves.

## The map: drafts and sets

**Who does it this way**

- **Insert of a new-record type:**
  - Drizzle: `values(value: PgInsertValue<...>)`, one or an array (repos/drizzle/drizzle-orm/src/pg-core/query-builders/insert.ts:151-155).
  - Kysely: `createPerson(person: NewPerson)`.
  - Diesel: a hand-written `NewPost`.
  - sqlc: a generated `CreateAuthorParams`.
  - Prisma 8: "you may leave out any field your contract gives a default or generates a value for on create, including the id. Passing an explicit id is accepted."
- **Update as set + where:**
  - Drizzle: `.update(cars).set({ color: 'red' }).where(and(eq(cars.color, 'green'), eq(cars.brand, 'BMW')))` (update.ts:606). There the where names the old value of the very column being set.
  - Kysely, Prisma, TypeORM's `update(criteria, partialEntity)`, and MikroORM's `nativeUpdate(entityName, where, data)`.
  - The ORMs offer it as a second form. EF Core recommends it "If you already know exactly which entities you wish to modify and how you wish to change them". Django says `update()` "also prevents a race condition" between loading an object and saving it.

**What they pay**

- There are more types per model: read, new, changed. Kysely and Drizzle derive all three from one table declaration, and Effect's `Model.Class` derives them from one model, so the cost is names, not duplicate field lists.
- The write does not run the entity's own checks. The domain must decide before the call, and the where only repeats the fact that was checked.
- A missed condition is quiet unless the code looks. EF Core's docs check `numUpdated == 0` by hand, and Prisma's guide checks `count === 0`. The project already turns a miss into a defect.
- With a bare set, nothing ties fields together. "Completed" with no usage would type-check as a loose partial. A set typed by variant prevents that.

**The draft itself**

In these tools the new-record type is the input of the insert. None of the sources shows a domain factory that answers a "draft" as a named domain object. That part is this project's own step, not a community pattern. It is consistent with the pattern, because the type is the same one.

**The list form, `update([{ set, where }])`**

- The nearest match is MikroORM's internal `nativeUpdateMany(entityName, where: FilterQuery<T>[], data: EntityDictionary<T>[])` (v7.2.16, packages/sql/src/AbstractSqlDriver.ts:1580). It throws when fewer rows changed than were sent.
- Drizzle's `bulkUpdate(table, rows, { by })` matches by equality on key columns and leaves those columns out of the set (repos/drizzle/drizzle-orm/src/postgres/utils.ts:262-263). It cannot test a status and change it in one call. It also belongs to `drizzle-orm/postgres`, while the project uses `drizzle-orm/effect-postgres` (kernel/data/database.client.ts:1), where a search for "bulk" finds nothing.
- Two forms are therefore left: one hand-written statement over a values list, or one update per record in the caller's transaction. The project's rule `write-opens-no-transaction` says a write is one statement, so a loop hidden inside the repository would break it.

## The map: Effect's own contract

**What Effect 4.2.1 does** (paths under repos/effect; both modules are marked `@stability unstable`)

- `insert: (insert: S["insert"]["Type"]) => Effect<S["Type"], ...>` (packages/effect/src/sql/SqlModel.ts:46-52).
- `update: (update: S["update"]["Type"]) => Effect<S["Type"], ...>` (SqlModel.ts:56-62).
- **The id and times are filled before the repository is called.** The example is `Group.insert.makeEffect({ name, slug, notes: null }).pipe(Effect.flatMap(repo.insert), ...)`, commented "fills in the generated id and timestamps using the Effect clock" (ai-docs/src/40_sql/10_basics.ts:113-124). So the caller starts from fields without an id, and the repository receives a complete insert value.
- **A stored entity is not that insert value.** An insert time has the type `S["Type"] & Brand<"Override">` (packages/effect/src/schema/VariantSchema.ts, `Overrideable`). The first report's type check refused a stored order for this reason; I read that test file but did not rerun it.
- **Update matches by id only:** `where ${sql(idColumn)} = ${request[idColumn]}`, plus an optional soft-delete filter (SqlModel.ts:147-150). There is no argument for a status. A miss is a defect: `Effect.catchTag("NoSuchElementError", Effect.die)` (SqlModel.ts:161).
- **Many:** `makeResolvers` batches insert, insertVoid, findById and delete, but not update (SqlModel.ts:249-278). `sql.updateValues(value, alias)` is only a fragment for hand-written SQL (packages/effect/src/sql/Statement.ts:598-611).
- For anything else, the example says to combine the `sql` tag with `SqlSchema` (10_basics.ts:105-106).

**How far the project follows it** (paths under the repository root)

- It uses `Model.Class` and its variants, but not `makeRepository`: a search of application, kernel, packages and apps finds no use.
- **Insert: same step, different place.** The repository itself runs the insert variant's constructor and encodes the row (packages/schema/schema-row-codec.ts:63-72, 118-119). All three chat repositories take fields without id or times: `ChatFields` (application/core/chat/infra/data/chat.repository.ts:18-20), `RunFields` (domain/run/run.model.ts:128-136), `MessageFields` (domain/message/message.model.ts:68-73). The id and time columns have no database default (packages/db/db-column.ts:12-19), so the application must make them.
- **Update: it departs on purpose, in two ways.**
  - It takes a where with a guard: `update(set, where)`, with `RunUpdateWhere` requiring the status (run.repository.ts:20-22, 40-43).
  - It writes only the fields given, plus `updatedAt`. Effect's update constructor would otherwise reset an omitted chat title or context to none, because both have that default (chat.model.ts:38-49; schema-row-codec.ts:121-138).
- **The repositories are already mixed.** The chat update is a partial set (`ChatSet`, chat.repository.ts:26). The Run update takes a whole next Run plus a guard. All three inserts take drafts in effect, though the type is called "fields".
- **A miss is a defect,** as in Effect (chat.repository.ts:98-101, run.repository.ts:99-102).

## The map: recommendation

The research supports this much; the decision is yours.

**Update: `update(set, where)` is well supported.**
- It is the ordinary form in Drizzle, Kysely and Prisma, and the second form in the big ORMs.
- It is the only form read here in which the caller states "only if still in this status" in the write itself.
- Whole-model update is also respectable, but the tools that do it add change tracking or a version column. This codebase has neither.
- For chats, whole-model update would therefore need a version column. A rename during a long reply would then make one of the two writes fail, although they touch different fields.
- For Runs, both options come out nearly the same. Each status fixes all its columns, so a set typed as the next Run's update type is the whole variant, under a status guard. That is close to today's code.

**Insert: both forms are supported.**

| Form | What you get | What you pay |
|---|---|---|
| Whole model, id made first (Vernon) | the record has its identity before the write, so it can be linked, logged or retried by id | factories read the clock or take id and time as arguments; fields only a read fills must be left out |
| Draft, the insert fills id and times (closest to the typed tools) | factories stay pure functions; one place makes ids and times | no id until the insert answers; one more named value per model |
| Effect's own form: the caller runs `Model.insert.makeEffect(...)`, the repository takes the result | the library's documented path; the id is known before the write | the calling code runs one more effect per insert |

The insert parameter you described on 2026-12-24 (any variant's insert type, with id and times optional) is the closest match to Drizzle, Kysely and Prisma 8, because it also accepts an id the caller already has. It keeps the first row possible later without changing the repository.

The two halves are independent. "Whole model in, set + where for changes" is also a coherent pair: MikroORM offers `insert(entity or new-record data)` beside `nativeUpdate(where, data)`.

**What the research leaves open**
1. Whether any flow needs the id before the insert. In the ask flow the Run is built from the stored message (use-cases/ask-message.use-case.ts:59-60), so the order of writes supplies it today.
2. Whether "draft" deserves a name of its own. No source uses it as a domain object; the tools call it an insert type.
3. Whether `update` needs a list at all now. In the chat's production code every update call writes one record. The one loop of updates found is over prices (application/supporting/usage/services/llm-price/llm-price-store.service.ts:59-73). No ready-made call in the pinned Drizzle driver gives a guarded list, so it would be SQL written and tested here.
4. What a list answers when some conditions miss. MikroORM fails the whole flush; the project's rule for one record is a defect.

## The map: unverified

- The second reader's verdicts arrived as `null`, so no entry has a "holds" verdict. I reopened the main signatures and quotes at their official sources on 2026-12-24. A dagger in the table marks a cell I did not reopen.
- Not reopened, and so not relied on: Evans's 2015 DDD Reference, Vernon's 2013 book sample and 2011 paper, Fowler's Repository catalog page, and the Protean docs on early identity.
- Not reopened: Spring's `@Modifying` example and its return types; EF Core's `AddRange` and per-row batching; Rails's `create` and its default id; Django's `create` and `save`; Prisma 7's printed create types; TypeORM's id rules and result types; Kysely's result types; Diesel's count and None rules; SeaORM's ActiveValue and insert answers; Ecto's id generation; jOOQ's record rules and result counts; Exposed's insert, update and id examples.
- "No tool has it" statements (no per-record condition in a bulk update, no status argument on a save method, no domain-level draft) cover only the pages and files read, not the whole of each tool.
- No tool's docs show a literal "only if the status is still X" update. The nearest are a version in Prisma's where, a concurrency token in EF Core's Where, and Drizzle's where on the old colour while setting a new one. Using the same filter for a status is an inference from the form.
- Nothing was built or run. That Effect refuses a stored entity on insert rests on the first report's type check; I read its test file and the `Overrideable` type but did not rerun it.
- That a whole-chat write would overwrite a rival's title or context is reasoned from the code (two flows, two columns, no version column), not shown by a run.
- The project's HEAD moved from be5c80f42c to d0cddd6de8 while I was reading. I did not check what that commit changed, so the project line numbers are as read during this session.
- "Mainstream" is judged from how each tool's own docs present a form. No usage figures were looked up.

## The sweeps

### Family: Domain-Driven Design literature on repositories (Evans, Fowler's catalog, Vernon, Microsoft's .NET guide and sample; one DDD framework's docs on early ids)

Every repository contract opened here takes the whole aggregate on both writes. None shows a separate "new record" type without an id, and none shows an update that takes named fields plus a filter. (a) For create, the text or sample passes a built object to `add(x)`, `Add(x)` or `save(x)`. Vernon's code gets the id first, from `nextIdentity()` on the repository, which returns an application-made UUID, and passes it to the constructor. Microsoft's Order is the variant: its constructor takes no id, and the mapping fills an int key by Hi/Lo from a database sequence. (b) For update there are two styles. In the collection style nothing is called after the change, because the ORM tracks the loaded object. In the persistence style the caller calls `save(aggregate)` again. "Only if still in this status" is never a repository argument in the sources opened: the caller loads the aggregate and calls its method, which checks the status in memory. A concurrent change is caught, where it is caught at all, by a version number on the row; Vernon's text says stale updates "are rejected". (c) For many records, only Vernon's persistence-oriented samples have a bulk call, `saveAll(Collection<Product>)`, with whole aggregates and no per-record condition; the other contracts have none, and Fowler and Vernon advise one aggregate per transaction. (d) Vernon's writes return void, Microsoft's `Add` returns the entity and its `Order` update returns void, and none returns a count. The mainstream in this family is therefore: whole entity in, id made before the insert, load-change-save for updates, rules in the aggregate, and a version for races.

#### Eric Evans, "Domain-Driven Design Reference: Definitions and Pattern Summaries", 2015 (the author's own summary, CC BY 4.0)

- **Create accepts:** The whole object. The text gives no code, only prose: "Provide methods to add and remove objects, which will encapsulate the actual insertion or removal of data in the data store." The Factories pattern says the aggregate is complete before that: "Create an entire aggregate as a piece, enforcing its invariants." No separate new-record type is mentioned.
- **Id made by:** Not stated in the Repositories, Aggregates or Factories sections read.
- **Update accepts:** No update or save method is named; the listed methods are add, remove and select. The interface gives "the illusion of an in-memory collection of all objects of that aggregate's root type". No status or version condition is described. On partial access, it warns about queries, not writes: "Unconstrained queries may pull specific fields from objects, breaching encapsulation, or instantiate a few specific objects from the interior of an aggregate, blindsiding the aggregate root and making it impossible for these objects to enforce the rules of the domain model." On where rules live: "Domain logic moves into queries and application layer code, and the entities and value objects become mere data containers" is named as the harm. Rules belong to the root: "give enforcement responsibility to the root or some designated framework mechanism."
- **Many at once:** none for writes. Collections appear only as query results: "Return fully instantiated objects or collections of objects".
- **Answers:** Not stated.
- **Cited:** https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf, printed page 17 (Repositories), 16 (Aggregates), 18 (Factories)

#### Martin Fowler's site: the Repository page of the "Patterns of Enterprise Application Architecture" catalog (pattern by Edward Hieatt and Rob Mee, page dated 05 March 2003), and Fowler's "DDD_Aggregate" note (23 April 2013)

- **Create accepts:** The whole object. Prose only, no code on the page: "Objects can be added to and removed from the Repository, as they can from a simple collection of objects, and the mapping code encapsulated by the Repository will carry out the appropriate operations behind the scenes."
- **Id made by:** Not stated on either page.
- **Update accepts:** The Repository page names no update method: only add, remove and query by specification ("Client objects construct query specifications declaratively and submit them to Repository for satisfaction"). The Aggregate note is explicit on whole against partial: "Aggregates are the basic element of transfer of data storage - you request to load or save whole aggregates." No row condition is described.
- **Many at once:** none. The Aggregate note adds: "Transactions should not cross aggregate boundaries."
- **Answers:** Not stated.
- **Cited:** https://martinfowler.com/eaaCatalog/repository.html ; https://martinfowler.com/bliki/DDD_Aggregate.html (both opened 2026-12-24)

#### Vaughn Vernon, IDDD_Samples, the book's public sample code: the collection-oriented style (iddd_identityaccess, Hibernate), commit 9b27b117, 2022-03-26. The README says the code is "not meant to be a reflection of a production quality work".

- **Create accepts:** The whole entity, already holding its domain id. `public interface TenantRepository { public void add(Tenant aTenant); public TenantId nextIdentity(); public void remove(Tenant aTenant); public Tenant tenantNamed(String aName); public Tenant tenantOfId(TenantId aTenantId); }` The caller builds it first: `new Tenant(this.tenantRepository().nextIdentity(), aTenantName, aTenantDescription, true)`, then `this.tenantRepository().add(tenant);`
- **Id made by:** The application, before the write, through the repository: `public TenantId nextIdentity() { return new TenantId(UUID.randomUUID().toString().toUpperCase()); }`. No database call is made for it. The domain id reaches the constructor as an argument, so the caller supplies it. There is also a second, hidden surrogate key made by the database: `<id name="id" type="long" column="id" unsaved-value="-1"><generator class="native"/></id>`.
- **Update accepts:** There is no update method. The caller loads the object and changes it inside a transaction: `@Transactional public void deactivateTenant(DeactivateTenantCommand aCommand) { Tenant tenant = this.existingTenant(aCommand.getTenantId()); tenant.deactivate(); }`. Nothing is called on the repository afterwards. The state condition is a check inside the entity: `public void deactivate() { if (this.isActive()) { this.setActive(false); ...`. The race guard is a mapped version column: `<version column="concurrency_version" name="concurrencyVersion" type="int" />`.
- **Many at once:** none: the User, Group and Tenant repositories have `add` for one object only.
- **Answers:** `add` and `remove` return void. The Hibernate `add` turns a unique violation into an exception: `throw new IllegalStateException("Tenant is not unique.", e);`
- **Cited:** https://github.com/VaughnVernon/IDDD_Samples/tree/9b27b11773f62afb5d1b541abf51fb36516a7250 : iddd_identityaccess/src/main/java/com/saasovation/identityaccess/domain/model/identity/TenantRepository.java:17-28; .../infrastructure/persistence/HibernateTenantRepository.java:36-48; .../domain/model/identity/TenantProvisioningService.java (provisionTenant); .../domain/model/identity/Tenant.java:64-73; .../application/IdentityApplicationService.java:133-138; iddd_identityaccess/src/main/resources/Tenant.hbm.xml

#### Vaughn Vernon, IDDD_Samples: the persistence-oriented style (iddd_agilepm over the LevelDB key-value store; iddd_collaboration over an event store), commit 9b27b117

- **Create accepts:** The whole entity, through the same method that updates. `public interface ProductRepository { public Collection<Product> allProductsOfTenant(TenantId aTenantId); public ProductId nextIdentity(); public Product productOfDiscussionInitiationId(TenantId aTenantId, String aDiscussionInitiationId); public Product productOfId(TenantId aTenantId, ProductId aProductId); public void remove(Product aProduct); public void removeAll(Collection<Product> aProductCollection); public void save(Product aProduct); public void saveAll(Collection<Product> aProductCollection); }`
- **Id made by:** The application, before the write, through the repository. In the service: `productId = this.productRepository().nextIdentity();`, then `new Product(tenantId, productId, ...)`, then `this.productRepository().save(product);`, then `return productId.id();`. The implementation is `new ProductId(UUID.randomUUID().toString().toUpperCase())`.
- **Update accepts:** The whole aggregate again: load by id, call a method, `this.productRepository().save(product);`. The LevelDB save writes the full object under its key: `aUoW.write(primaryKey, aProduct);`. No method takes fields or a condition. State rules sit in the entity (for example `throw new IllegalStateException("Must be scheduled for release to commit to sprint.")` in BacklogItem). The LevelDB save takes a lock per tenant, `uow.lock(lockKey.key());`. In the event-store variant, `save(Calendar aCalendar)` appends at the expected version, `new EventStreamId(aCalendar.tenant().id(), aCalendar.calendarId().id(), aCalendar.mutatedVersion())`, and the store's comment says "appending a stale version will fail the pk constraint".
- **Many at once:** `public void saveAll(Collection<Product> aProductCollection);` and `public void removeAll(Collection<Product> aProductCollection);`. Each record carries its own values as a whole aggregate. It has no per-record condition. The implementation loops over the collection and saves each one within one unit of work. The event-store CalendarRepository has only `save`, no bulk form.
- **Answers:** void for all writes.
- **Cited:** https://github.com/VaughnVernon/IDDD_Samples/tree/9b27b11773f62afb5d1b541abf51fb36516a7250 : iddd_agilepm/src/main/java/com/saasovation/agilepm/domain/model/product/ProductRepository.java:21-38; .../port/adapter/persistence/LevelDBProductRepository.java:63-66,133-161; .../application/product/ProductApplicationService.java:221-260; .../domain/model/product/backlogitem/BacklogItem.java:177; iddd_collaboration/.../port/adapter/persistence/repository/EventStoreCalendarRepository.java:48-62; iddd_common/.../eventsourcing/mysql/MySQLJDBCEventStore.java:61-65

#### Vaughn Vernon, "Implementing Domain-Driven Design" (Addison-Wesley, 2013): the publisher's public sample PDF, which holds chapter 10 (Aggregates), the contents and the index; and his paper "Effective Aggregate Design, Part I" (2011)

- **Create accepts:** The whole entity with its id. `Product product = new Product(new TenantId(aTenantId), this.productRepository.nextIdentity(), "My Product", "This is the description of my product.", ...); this.productRepository.add(product); return product.productId().id();`
- **Id made by:** The application, through the repository, before the object exists: "The implementation of ProductRepository has nextIdentity() generate ProductId as a UUID", and "Using nextIdentity(), a client Application Service can instantiate a Product with its globally unique identity". The book keeps two ids apart: ProductId "is the domain-specific identity, and it is different from the surrogate identity provided by ConcurrencySafeEntity". The contents list the alternatives by section title: "Application Generates Identity" (175), "Persistence Mechanism Generates Identity" (179), "When the Timing of Identity Generation Matters" (184). Those sections themselves are not in the public sample.
- **Update accepts:** The whole aggregate, guarded by a version and not by a status filter: "objects carry a version number that is incremented when changes are made and checked before they are saved to the database. If the version on the persisted object is greater than the version on the client's copy, the client's is considered stale and updates are rejected." Key-value stores behave the same way: "the entire aggregate is often serialized as one value, unless designed to save composed parts separately" (2011 paper). On rules, clients should use a command on the object and not "make a decision based on the state it got" (Tell, Don't Ask, page 383). He does let a repository compute a read: a TaskRepository method that sums hours in the database.
- **Many at once:** Not shown in the sample. It argues against changing many aggregates together: "Limiting modification to one Aggregate instance per transaction may sound overly strict. However, it is a rule of thumb and should be the goal in most cases."
- **Answers:** `add` is called as a statement and its result is unused; the application service returns the id it already had. The signature itself is not printed in the sample.
- **Cited:** https://www.ciscopress.com/content/images/9780321834577/samplepages/0321834577.pdf, printed pages 380-387 (identity 381-382, optimistic concurrency 385-387), 354 (one aggregate per transaction), chapter 10 opening (version passage, PDF page 47), contents (PDF pages 12, 15-16: "Collection-Oriented Repositories" 402, "Persistence-Oriented Repositories" 418) ; https://www.dddcommunity.org/wp-content/uploads/files/pdf_articles/Vernon_2011_1.pdf, page 2 with footnote 2

#### Microsoft, ".NET Microservices: Architecture for Containerized .NET Applications", DDD and CQRS chapter (dotnet/docs main at 25862682; pages dated 10/08/2018 to 02/02/2021), with its reference app dotnet/eShop at f75cb1d7, 2026-11-30

- **Create accepts:** The whole entity, but with no id passed by the caller. `public interface IOrderRepository : IRepository<Order> { Order Add(Order order); void Update(Order order); Task<Order> GetAsync(int orderId); }`. The handler builds it, `new Order(message.UserId, message.UserName, address, message.PaymentToken)`, then `_orderRepository.Add(order);`. The entity base class has a notion of not-yet-identified: `public bool IsTransient() { return this.Id == default(Int32); }`.
- **Id made by:** The persistence tool, from a database sequence, before the row is committed: `orderConfiguration.Property(o => o.Id).UseHiLo("orderseq", OrderingContext.DEFAULT_SCHEMA);`. The guide's reason: "The Hi/Lo algorithm is useful when you need unique keys before committing changes... This lets you start using the identifiers right away". It prefers this to GUIDs only for readability: "It generates a human readable identifier, unlike techniques that use GUIDs." The caller cannot set it from outside: `Id` has a `protected set`. The command does not carry it: "`CreateOrderCommand` does not have an order ID, because the order has not been created yet."
- **Update accepts:** The whole entity: `void Update(Order order)`, implemented as `_context.Entry(order).State = EntityState.Modified;`. The guide's flow is load, change in memory, save: "you use repositories to get the data you want to update from the database. You update it in memory with the data passed with the commands, and you then add or update the data (domain entities) in the database through a transaction." In eShop the cancel handler does not even call Update: `GetAsync`, `orderToUpdate.SetCancelledStatus();`, `UnitOfWork.SaveEntitiesAsync(...)`. The status condition is in the entity: `if (OrderStatus == OrderStatus.Paid || OrderStatus == OrderStatus.Shipped) { StatusChangeException(OrderStatus.Cancelled); }`. A search of eShop's Ordering projects outside migrations found no `IsConcurrencyToken` or `IsRowVersion`. On where rules live: "most of the code related to consistency and business rules of the aggregate's entities should be implemented as methods in the Order aggregate root class".
- **Many at once:** none in the contract. Several tracked changes are committed together by the unit of work, `SaveEntitiesAsync`. The guide describes a unit of work as "a single transaction that involves multiple insert, update, or delete operations".
- **Answers:** `Add` returns the entity (`return _context.Orders.Add(order).Entity;`). `Update` returns void for Order; eShop's IBuyerRepository has `Buyer Update(Buyer buyer)`. The commit returns a bool: eShop's `SaveEntitiesAsync` discards the row count (`_ = await base.SaveChangesAsync(cancellationToken); return true;`).
- **Cited:** https://learn.microsoft.com/en-us/dotnet/architecture/microservices/microservice-ddd-cqrs-patterns/ pages seedwork-domain-model-base-classes-interfaces, infrastructure-persistence-layer-design, infrastructure-persistence-layer-implementation-entity-framework-core, net-core-microservice-domain-model, microservice-application-layer-implementation-web-api (read as source at https://github.com/dotnet/docs/tree/main/docs/architecture/microservices/microservice-ddd-cqrs-patterns); https://github.com/dotnet/eShop/tree/f75cb1d7f56b6a65dbe0eb578a3e8317a542d6bd : src/Ordering.Domain/AggregatesModel/OrderAggregate/IOrderRepository.cs:6-13, src/Ordering.Infrastructure/Repositories/OrderRepository.cs:15-37, src/Ordering.Infrastructure/OrderingContext.cs:45-60, src/Ordering.API/Application/Commands/CancelOrderCommandHandler.cs:19-29, src/Ordering.Domain/AggregatesModel/OrderAggregate/Order.cs:140-151

#### Protean, a Python DDD framework: its docs page "Creating Identities Early" (the /latest/ docs, version number not shown on the page). Outside the named list; included because it states openly the early-against-late argument that Vernon's public material only names.

- **Create accepts:** The page covers identity, not the repository's write signature. The aggregate has its id as soon as it is constructed: `order = Order(customer_id="cust-789", total=149.99); print(order.order_id)  # '9cf4ddc4-2919-4021-bd1a-c8083b5fdda7'`.
- **Id made by:** The application, or the caller of the API, before the write. "Give the aggregate its identity when you create it, or earlier still, wherever the intent starts." The caller may hand its own: "`Auto` takes an explicit value and uses it as given. Leave it out and you get a generated one." Its case against a database id: a command cannot name what it creates; the API answer waits on the write; "A retry cannot be spotted by identity"; "Events raised during creation carry no stable reference"; "Auto-increment depends on a single sequence."
- **Update accepts:** Not covered in the part read.
- **Many at once:** Not covered in the part read (so not a claim that the framework has none).
- **Answers:** Not covered in the part read.
- **Cited:** https://docs.proteanhq.com/latest/patterns/creating-identities-early/ (opened 2026-12-24; first part of the page read)

Unverified in this family:

- Vernon's own argument for early against late identity generation (book pages 184-186) and his prose on the two repository styles (chapter 12, pages 402-420) were not read. O'Reilly's preview pages answered "Access Denied" to my requests (sent with a browser-style user agent), and I did not try another way in. Search-result summaries of those pages say identity can be made early, at construction, or late, at persistence, and that save() is needed when the store does not track object changes. That is second-hand.
- The labels "collection-oriented" and "persistence-oriented" on the sample projects are my mapping: from the method names (add/remove against save/saveAll) and the book's chapter 12 section titles. The sample code itself does not use the labels.
- No source opened says in so many words that "a repository holds no business rule". The nearest statements place the rules in the aggregate (Evans, Microsoft, Vernon's Tell, Don't Ask).
- No source opened discusses a set + where update that carries a status condition, either for or against. The finding that it is absent covers only the pages and files read, not Evans's 2003 book or Vernon's chapter 12.
- The exact moment Entity Framework assigns the Hi/Lo id (at Add or at commit) was not checked in its own docs; Microsoft's guide says only that the ids are usable before committing.
- That Hibernate rejects a stale row through the mapped version column was not run; it rests on the mapping file and Vernon's text.
- In iddd_agilepm the entity has a concurrencyVersion field, but a search of its main code found only its declaration and accessors, with no check. That is a reading of the code, not a run.
- None of the texts says who sets creation or update times. None of the quoted interfaces has a parameter for them.
- Vernon's post on kalele.io about an aggregate store returned an empty page, so nothing is reported from it.

### Family: Widely used ORMs outside TypeScript: Spring Data JPA, Hibernate / Jakarta Persistence, Entity Framework Core, Rails Active Record, Django

Create: the three Java/.NET tools (Spring Data, Jakarta Persistence/Hibernate, EF Core) and Django take an instance of the entity class itself; Rails create, and Django's objects.create shorthand, take plain attributes and build the instance. None of the five documents a separate "new record" type: the same class is used with its id unset. Id: the ordinary default is that the caller leaves it unset and the tool or database fills it at the write. All five also let the application supply it, and UUIDs are usually made in application memory (Hibernate, EF Core on SQL Server, Django), but by the database in the Rails PostgreSQL guide. An application-made id has a cost where one save method decides insert or update by "is the id null" (Spring Data, EF Core Update): the caller must then say which it is by a flag, a version field, or a separate Add. Update: the ordinary form is load the entity, change it, save it; EF Core and Hibernate find the changed fields themselves, and Django's save writes all fields unless update_fields is given. The ordinary guard against a concurrent change is a version column checked by the tool (Spring Data, Hibernate, EF Core, Rails), which raises an error; the Django pages read showed no built-in version check. "Only if the row is still in this status" is not part of the save-the-object form; each tool offers it through a second form, a filter plus the fields to set (@Modifying @Query, JPQL UPDATE, ExecuteUpdate, update_all, QuerySet.update), and the caller reads the returned count, zero meaning the condition did not hold. That second form is a bypass for Hibernate and Rails (no version check, or no callbacks), but EF Core and Django recommend it outright when you already know the row and the change. Many at once: every tool has a bulk create from a list; for an update with different values per row the tools take a list of entities or a hash per id, and none of the pages read offers a different condition per row in one call. Answers: create and save usually give back the stored entity (Rails instance update and Django save are exceptions), and set-with-where forms give back a count.

#### Spring Data JPA (reference docs, current; Spring Data Commons CrudRepository Javadoc, current; SimpleJpaRepository source at tag 4.1.0)

- **Create accepts:** The whole entity. ORDINARY contract: one method for insert and update, `<S extends T> S save(S entity)`. The docs: "It persists or merges the given entity by using the underlying JPA EntityManager. If the entity has not yet been persisted, Spring Data JPA saves the entity with a call to the entityManager.persist(…) method. Otherwise, it calls the entityManager.merge(…) method." There is no separate new-record type. How it decides (default): "inspects first if there is a Version-property of non-primitive type. If there is, the entity is considered new if the value of that property is null. Without such a Version-property Spring Data JPA inspects the identifier property of the given entity. If the identifier property is null, then the entity is assumed to be new. Otherwise, it is assumed to be not new."
- **Id made by:** Spring Data does not make it; the JPA provider or the database does (see the Jakarta Persistence entry). The caller may hand its own, at a cost: "Option 1 is not an option for entities that use manually assigned identifiers and no version attribute as with those the identifier will always be non-null." The documented remedy is to implement `Persistable` with a transient flag, `private boolean isNew = true;`, flipped by `@PostPersist @PostLoad`.
- **Update accepts:** ORDINARY: the whole entity, again through `save`. The condition is a version attribute: OptimisticLockingFailureException "when the entity uses optimistic locking and has a version attribute with a different value from that found in the persistence store. Also thrown if the entity is assumed to be present but does not exist in the database." ESCAPE HATCH: a hand-written set + where. `@Modifying @Query("update User u set u.firstname = ?1 where u.lastname = ?2") int setFixedFirstnameFor(String firstname, String lastname);` A status condition would go in that where clause (inference from the form; the docs show no status example). Its side effect: "As the EntityManager might contain outdated entities after the execution of the modifying query, we do not automatically clear it".
- **Many at once:** Create and update: `<S extends T> Iterable<S> saveAll(Iterable<S> entities)`, so each record carries its own values. In the source it is a loop: `for (S entity : entities) { result.add(save(entity)); }`. Per-record condition: only each entity's own version. One @Modifying query applies one set and one where.
- **Answers:** save: "the saved entity", with the advice "Use the returned instance for further operations as the save operation might have changed the entity instance completely." saveAll: "the saved entities. The returned Iterable will have the same size as the Iterable passed as an argument." @Modifying query: the source's error text says "Modifying queries can only use void, int/Integer, or long/Long as return type".
- **Cited:** https://docs.spring.io/spring-data/jpa/reference/jpa/entity-persistence.html (Saving Entities; Entity State-detection Strategies). https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html (Modifying Queries, Example 22). https://docs.spring.io/spring-data/commons/docs/current/api/org/springframework/data/repository/CrudRepository.html. https://raw.githubusercontent.com/spring-projects/spring-data-jpa/4.1.0/spring-data-jpa/src/main/java/org/springframework/data/jpa/repository/support/SimpleJpaRepository.java lines 659-694. Same tag, .../jpa/repository/query/JpaQueryExecution.java line 368.

#### Jakarta Persistence 3.2 specification (Release: April 10, 2024)

- **Create accepts:** The whole entity. `void persist(Object entity);` "Make a new entity instance managed and persistent, resulting in its insertion in the database when the persistence context is synchronized with the database". Its parameter is "a new, managed, or removed entity instance". No separate new-record type.
- **Id made by:** Either side. With `@GeneratedValue` the provider or database makes it: `public enum GenerationType { TABLE, SEQUENCE, IDENTITY, UUID, AUTO };`. "The SEQUENCE and IDENTITY values specify the use of a database sequence or identity column, respectively." "The UUID value indicates that the persistence provider should assign an RFC 4122 Universally Unique IDentifier." Application-assigned ids are described in the Hibernate entry.
- **Update accepts:** ORDINARY: change a managed entity, or pass a whole detached one to `<T> T merge(T entity);` where "the state of X is copied onto a pre-existing managed entity instance X' of the same identity or a new managed copy X' of X is created." The condition is a version column: "Any Version columns used by the entity must be checked by the persistence runtime implementation during the merge operation and/or at flush or commit time. In the absence of Version columns there is no additional version checking done". ESCAPE HATCH: "Bulk Update", set + where: `update_statement ::= update_clause [where_clause]`, example `UPDATE Customer c SET c.status = 'outstanding' WHERE c.balance < 10000`. Its warning: "Bulk update maps directly to a database update operation, bypassing optimistic locking checks. Portable applications must manually update the value of the version column, if desired, and/or manually validate the value of the version column."
- **Many at once:** No list form of persist or merge is among the passages read. Many rows are written by calling them repeatedly; the bulk UPDATE applies one set and one where to all matching rows.
- **Answers:** persist: nothing (void). merge: "the managed instance that the state was merged to". Bulk update, `int executeUpdate();`: "the number of entities updated or deleted".
- **Cited:** https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2 : sections 3.3.2 (Persisting an Entity Instance), 3.3.7.1 (Merging Detached Entity State), 4.11 (Bulk Update and Delete Operations), the GeneratedValue annotation (before 11.1.22), and the EntityManager and Query interface listings in the same document.

#### Hibernate ORM 7.1 (documentation sources and StatelessSession source, branch 7.1)

- **Create accepts:** The whole entity. Stateful session (ORDINARY): `persist(Object)`, "Make a transient object persistent and schedule a SQL `insert` statement for later execution". Stateless session (the command-style alternative): `Object insert(Object entity);` with "@param entity a new transient instance".
- **Id made by:** "Identifier values may be: assigned by the application, that is, by your Java code, or generated and assigned by Hibernate." Assigned means "the application itself will assign the value to the identifier attribute prior to persisting the entity." UUID: "this UUID is generated in Java code: `@Id @GeneratedValue UUID id;`". `IDENTITY` maps to "a SQL `identity`, `auto_increment`, or `bigserial` column". So all three makers are supported and the caller may hand its own when the id is not declared generated.
- **Update accepts:** ORDINARY: no update call at all. "Also notice that there's no `update()` operation for a stateful session. Modifications are automatically detected when the session is flushed." Detached copy: `merge(Object)`. Stateless: `void update(Object entity);` with "a detached entity instance", the whole entity. ESCAPE HATCH: a mutation query with set + where, for example HQL `update versioned Book set title = :newTitle where ssn = :ssn`; the keyword `versioned` "specifies that Hibernate should increment the version number or update the last modification timestamp". A condition on the current row goes in that where clause (inference from the form).
- **Many at once:** StatelessSession, since 7.0, marked @Incubating: `void insertMultiple(List<?> entities);`, `void updateMultiple(List<?> entities);`, `void upsertMultiple(List<?> entities);`. Each entity has its own values; no parameter takes a per-record condition. Stateful session: repeated persist with JDBC batching, where "JDBC batching is not enabled by default" and "Hibernate disables insert batching at the JDBC level transparently if you use an identity identifier generator."
- **Answers:** Stateless insert: "The identifier of the inserted entity"; where the id is generated it "is generated and assigned to the given instance". Stateless update and the *Multiple methods: void. merge: "return the persistent object". executeUpdate(): "returns the number of entities affected by the `insert`, `update`, or `delete`".
- **Cited:** All under https://raw.githubusercontent.com/hibernate/hibernate-orm/7.1/ : documentation/src/main/asciidoc/introduction/Interacting.adoc (table of methods, lines 250-273); introduction/Entities.adoc lines 200-254; introduction/Querying.adoc line 86; introduction/Tuning.adoc lines 907-944; querylanguage/Concepts.adoc lines 304-314; userguide/chapters/domain/identifiers.adoc (Assigned identifiers); userguide/chapters/batch/Batching.adoc lines 69-75; hibernate-core/src/main/java/org/hibernate/StatelessSession.java. The rendered site docs.hibernate.org returned HTTP 526, so the sources it is built from were read instead.

#### Entity Framework Core (docs repository, branch live, page dates 2016 to 2025; API reference for EF Core 10.0)

- **Create accepts:** The whole entity, usually with its key unset. ORDINARY: `var blog = new Blog { Url = "http://example.com" }; context.Blogs.Add(blog); await context.SaveChangesAsync();`. The docs: "Use the DbSet.Add method to add new instances of your entity classes. The data will be inserted into the database when you call DbContext.SaveChanges". No separate new-record type.
- **Id made by:** By default the tool or the database: "non-composite primary keys of type short, int, long, or Guid are set up to have values generated for inserted entities if a value isn't provided by the application." A numeric key on SQL Server is an IDENTITY column; for a GUID key on SQL Server "the provider automatically performs value generation client-side, using an algorithm to generate optimal sequential GUID values." The caller may hand its own: "An explicit key value can still be set even when using generated key values. EF Core will then attempt to insert using this key value." Generation can also be turned off, and then "the key properties must be explicitly set before calling `Add`". Creation time: "EF Core providers usually don't set up value generation automatically for date/time columns - you have to configure this yourself."
- **Update accepts:** ORDINARY: change the loaded entity, then save. "Simply modify the values assigned to properties and then call `SaveChanges`"; EF "only updates those properties in the database" that changed. For an entity loaded elsewhere, `Update(entity)` marks the whole entity; "if the entity has an auto-generated key, and no key value has been set, then the entity is instead automatically marked for insert." The condition is a concurrency token, compared with the value first read: `UPDATE [People] SET [FirstName] = @p0 WHERE [PersonId] = @p1 AND [Version] = @p2;`. SECOND, documented as one of "two fundamental approaches", set + where: `context.Blogs.Where(b => b.Rating < 3).ExecuteUpdateAsync(setters => setters.SetProperty(b => b.IsVisible, false));`. A condition on the current row is written in Where: `.Where(b => b.Id == id && b.ConcurrencyToken == concurrencyToken).ExecuteUpdateAsync(/* ... */); if (numUpdated == 0) { throw new Exception("Update failed!"); }`. When to use it: "If you already know exactly which entities you wish to modify and how you wish to change them, use `ExecuteUpdate` and `ExecuteDelete`."
- **Many at once:** Create: `void AddRange(IEnumerable<TEntity> entities)`, then SaveChanges. Update with per-record values: change many tracked entities, then one SaveChanges; EF batches the statements, "automatically batching together all updates in a single roundtrip", but "still sends an UPDATE statement per employee". Each entity's condition is its own concurrency token. ExecuteUpdate: one filter for all rows, and "Multiple invocations of these methods cannot be batched." It cannot insert: "insertion must be done via DbSet.Add and DbContext.SaveChanges".
- **Answers:** SaveChangesAsync: `Task<int>`, "the number of state entries written to the database". Generated keys are put on the instance: "real key values are read back from the database". A failed token check throws DbUpdateConcurrencyException. ExecuteUpdateAsync: `Task<int>`, "The total number of rows updated in the database." AddRange: void.
- **Cited:** Under https://raw.githubusercontent.com/dotnet/EntityFramework.Docs/live/entity-framework/core/ : saving/index.md (ms.date 10/10/2022), saving/basic.md (4/30/2023), saving/execute-insert-update-delete.md (4/30/2023), saving/disconnected-entities.md (10/27/2016), saving/concurrency.md, modeling/generated-properties.md (5/27/2025), change-tracking/explicit-tracking.md lines 39-306, performance/efficient-updating.md (12/1/2020). Sample: .../live/samples/core/Saving/Basics/Sample.cs. API: https://learn.microsoft.com/en-us/dotnet/api/microsoft.entityframeworkcore.entityframeworkqueryableextensions.executeupdateasync?view=efcore-10.0, .../microsoft.entityframeworkcore.dbcontext.savechangesasync?view=efcore-10.0, .../microsoft.entityframeworkcore.dbset-1.addrange?view=efcore-10.0.

#### Ruby on Rails Active Record 8.1.4.1 (API docs and guides)

- **Create accepts:** Plain fields, not an entity. ORDINARY: `create(attributes = nil, &block)`, example `User.create(first_name: 'Jamie')`. "The attributes parameter can be either a Hash or an Array of Hashes. These Hashes describe the attributes on the objects that are to be created." The other ordinary path is to build an instance with `new` and call `save`: "If the model is new, a record gets created in the database, otherwise the existing record gets updated."
- **Id made by:** The database by default. Guide: "By default, Active Record will use an integer column named id as the table's primary key", and in the create example "Note that the `id` is assigned as this record is committed to the database." UUID keys in the PostgreSQL guide are also made by the database: "gen_random_uuid() (from pgcrypto) is assumed if no :default option was passed to create_table." The caller may hand its own: `Order.create!(id: [1, 2], status: "pending")` (composite key guide) and `{ id: 1, title: "Rework", author: "David" }` in insert_all. Times: created_at "Automatically gets set to the current date and time when the" record is first created.
- **Update accepts:** ORDINARY: the changed fields, on a loaded object. `update(attributes)`: "Updates the attributes of the model from the passed-in hash and saves the record, all wrapped in a transaction." The condition is the `lock_version` column: if another process changed the record, "an ActiveRecord::StaleObjectError exception is thrown if that has occurred and the update is ignored." ESCAPE HATCH: set + where. `Book.where('title LIKE ?', '%Rails%').update_all(author: 'David')`; it "constructs a single SQL UPDATE statement and sends it straight to the database. It does not instantiate the involved models and it does not trigger Active Record callbacks or validations." It also "will not automatically update updated_at/updated_on columns". A status condition goes in `where` (inference from the form).
- **Many at once:** Create: `User.create([{ first_name: 'Jamie' }, { first_name: 'Jeremy' }])`, which the source shows is one create per hash; or `insert_all(attributes, returning: nil, unique_by: nil, record_timestamps: nil)`, "in a single SQL INSERT statement", without callbacks or validations, where every Hash "must have the same keys" and duplicates are skipped. Update with per-record values: `people = { 1 => { "first_name" => "David" }, 2 => { "first_name" => "Jeremy" } }; Person.update(people.keys, people.values)`, but it "will run an UPDATE query for each record". One statement: `upsert_all(attributes, on_duplicate: :update, update_only: nil, returning: nil, unique_by: nil, record_timestamps: nil)`, which inserts any row that is missing. None takes a per-record condition.
- **Answers:** create: "The resulting object is returned whether the object was saved successfully to the database or not"; create! raises on failed validation. Instance update: true or false ("the saving will fail and false will be returned"). Class-level update(id, attributes): the object or objects. update_all: "Returns the number of rows affected." insert_all and upsert_all: "an ActiveRecord::Result with its contents based on :returning", by default the primary key (PostgreSQL, SQLite3 and MariaDB only).
- **Cited:** https://api.rubyonrails.org/classes/ActiveRecord/Persistence/ClassMethods.html (create, create!, update), https://api.rubyonrails.org/classes/ActiveRecord/Persistence.html (save, update), https://api.rubyonrails.org/classes/ActiveRecord/Relation.html (insert_all, update_all, upsert_all), https://api.rubyonrails.org/classes/ActiveRecord/Locking/Optimistic.html; the first and last of these pages are marked v8.1.4.1. https://guides.rubyonrails.org/active_record_basics.html, https://guides.rubyonrails.org/active_record_postgresql.html (section 2, UUID Primary Keys), https://guides.rubyonrails.org/active_record_composite_primary_keys.html.

#### Django 6.1 (official documentation; bulk_update source, branch stable/6.1.x)

- **Create accepts:** Either plain fields or a whole instance, stated as the same thing. ORDINARY: `create(**kwargs)`: "A convenience method for creating an object and saving it all in one step. Thus: `p = Person.objects.create(first_name="Bruce", last_name="Springsteen")` and: `p = Person(first_name="Bruce", last_name="Springsteen")` `p.save(force_insert=True)` are equivalent." No separate new-record type.
- **Id made by:** The database by default: "There's no way to tell what the value of an ID will be before you call save(), because that value is calculated by your database, not by Django." UUID keys are made by the application when the object is built: "The database will not generate the UUID for you, so it is recommended to use default: `id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)`". The caller may hand its own; create() then fails with IntegrityError if the key exists, while plain save() with an existing key overwrites that row (`b4.save() # Overrides the previous blog with ID=3!`). Times: `auto_now_add` sets the field "when the object is first created", and "even if you set a value for this field when creating the object, it will be ignored."
- **Update accepts:** ORDINARY for an object in hand: the whole instance, `Model.save(*, force_insert=False, force_update=False, using=DEFAULT_DB_ALIAS, update_fields=None)`. It writes all fields unless narrowed: `product.save(update_fields=["name"])`. save() serves insert and update: "If the object's primary key attribute is set to anything except None, Django executes an UPDATE"; if that touched no row, an INSERT (the rule differs when the key has a default: UPDATE only for "an existing model instance"). SET + WHERE, also a documented first choice: `Entry.objects.filter(id=10).update(comments_on=False)`. "If you're just updating a record and don't need to do anything with the model object, the most efficient approach is to call update(), rather than loading the model object into memory." It "also prevents a race condition wherein something might change in your database in the short period of time between loading the object and calling save()." A condition on the current row is one more filter argument (inference from the form). update() does not call save(), send the save signals or honour auto_now.
- **Many at once:** Create: `bulk_create(objs, batch_size=None, ignore_conflicts=False, update_conflicts=False, update_fields=None, unique_fields=None)`, "generally only 1 query, no matter how many objects there are". Update with per-record values: `bulk_update(objs, fields, batch_size=None)`, example `Entry.objects.bulk_update(objs, ["headline"])`, "generally with one query". The source builds `CASE WHEN pk = … THEN value` per field and filters by `pk__in` only, so it has no per-record condition; the list of fields is the same for all objects. Both skip save() and the signals.
- **Answers:** create: the created object. save(): no documented return value in the section read; a forced update that touches no row raises NotUpdated (since 6.0). update(): "returns the number of rows matched (which may not be equal to the number of rows updated if some rows already have the new value)". bulk_create: "returns created objects as a list, in the same order as provided". bulk_update: "returns the number of objects updated", which "may be fewer than the number of objects passed in".
- **Cited:** https://docs.djangoproject.com/en/6.1/ref/models/querysets/ (create, bulk_create, bulk_update, update), https://docs.djangoproject.com/en/6.1/ref/models/instances/ (Saving objects; How Django knows to UPDATE vs. INSERT; Specifying which fields to save), https://docs.djangoproject.com/en/6.1/ref/models/fields/ (UUIDField, DateField.auto_now_add), https://docs.djangoproject.com/en/6.1/topics/db/queries/ (Updating multiple objects at once). https://raw.githubusercontent.com/django/django/stable/6.1.x/django/db/models/query.py lines 991-1046.

Unverified in this family:

- "No per-row condition in a bulk update" and "no separate new-record type" are absences: they hold for the pages and signatures read, not for every page of each tool's documentation.
- Django: no built-in version-column check was seen on the four pages read; the rest of the documentation was not searched for one.
- No tool's docs were seen showing a literal "only if the status is still X" example. The closest is EF Core's Where on id and concurrency token with a check of the returned count. For Spring Data, Hibernate, Rails and Django, putting the status in the where or filter is inferred from the form.
- Spring Data: the exact version of the unversioned reference pages was not confirmed. The site's version list shows 4.2.1 as the newest stable release; the Modifying Javadoc page reads 4.1.0, and the source was read at tag 4.1.0.
- Hibernate: the rendered documentation site returned HTTP 526, so the quotes come from the documentation sources on branch 7.1, not the published pages. Whether 7.1 is the newest release was not checked.
- EF Core: the concurrency and explicit-tracking pages' dates were not recorded, and the return type of DbSet.Add was not read.
- Django: that create() returns the created object is shown by its use in the bulk_update example (objects from create() are then modified), not by a sentence in the create() section.
- No usage statistics were looked up: "ordinary" and "escape hatch" are judged from how each tool's own documentation presents the form, not from measured community use.

### Family: TypeScript tools: Prisma Client (7 and 8), TypeORM, MikroORM, Kysely; and the two pinned libraries, Drizzle 1.0.0-rc.6 and Effect 4.2.1

(a) The mainstream create takes a new-record shape derived from the table or model, not the stored entity type: Prisma's <Model>CreateInput, Kysely's Insertable<T>, Drizzle's $inferInsert, MikroORM's RequiredEntityData, Effect's Model.insert. In all but Effect the generated fields (id, times) are optional in that shape, so a caller may leave them out or hand its own, unless the column is declared as one the caller may never write. Effect is the exception: its repository's insert requires the id and the times when they are application-made, and `Model.insert.makeEffect(...)` fills them before the repository is called; a database-made field is absent from the insert type. TypeORM's save and MikroORM's persist and flush are the entity-shaped creates, and they sit beside plain-field inserts in the same tools. (b) The mainstream update is changed fields plus a filter; a condition such as "only if still in this status" is one more term of that filter (Prisma where, Drizzle and Kysely where, TypeORM criteria, MikroORM nativeUpdate where). Effect's makeRepository is again the exception: update takes the model's whole update variant, matches on the id only (plus an optional soft-delete filter), has no parameter for another condition, and dies with a defect when no row matches. (c) Every tool inserts many records in one call, but most have no typed call for many updates with per-record values; the ones found are Drizzle's new db.bulkUpdate in its own Postgres driver, MikroORM's flush, TypeORM's save(array), and Effect's low-level sql.updateValues fragment. (d) Answers split in two: the ORMs' single-record writes and Effect's return the stored record, while bulk and builder writes return a count or a driver result unless returning is asked for. A guarded update reports a lost condition as a count of 0, an empty returning list, a null, or a thrown error, depending on the tool.

#### Effect 4.2.1: SqlModel.makeRepository and makeResolvers, the library's own repository contract (vendored source; the module is marked @stability unstable)

- **Create accepts:** A separate new-record type: the model's insert variant, S["insert"]["Type"]. It is neither the select-variant entity nor loose fields.

The contract in full (SqlModel.ts:35-79):

export const makeRepository = <
  S extends Model.Any,
  Id extends (keyof S["Type"]) & (keyof S["update"]["Type"]) & (keyof S["fields"]),
  SoftDelete extends keyof S["fields"] = never
>(Model: S, options: {
  readonly tableName: string
  readonly spanPrefix: string
  readonly idColumn: Id
  readonly softDeleteColumn?: SoftDelete | undefined
}): Effect.Effect<
  {
    readonly insert: (insert: S["insert"]["Type"]) => Effect.Effect<S["Type"], Schema.SchemaError | SqlError, S["DecodingServices"] | S["insert"]["EncodingServices"]>
    readonly insertVoid: (insert: S["insert"]["Type"]) => Effect.Effect<void, Schema.SchemaError | SqlError, S["insert"]["EncodingServices"]>
    readonly update: (update: S["update"]["Type"]) => Effect.Effect<S["Type"], Schema.SchemaError | SqlError, S["DecodingServices"] | S["update"]["EncodingServices"]>
    readonly updateVoid: (update: S["update"]["Type"]) => Effect.Effect<void, Schema.SchemaError | SqlError, S["update"]["EncodingServices"]>
    readonly findById: (id: S["fields"][Id]["Type"]) => Effect.Effect<S["Type"], Cause.NoSuchElementError | Schema.SchemaError | SqlError, S["DecodingServices"] | S["fields"][Id]["EncodingServices"]>
    readonly delete: (id: S["fields"][Id]["Type"]) => Effect.Effect<void, Schema.SchemaError | SqlError, S["fields"][Id]["EncodingServices"]>
  },
  never,
  SqlClient
>

Experiment (tsc 7.0.2 against the installed effect 4.2.1, in the scratch folder) on a model with UuidV7Insert, DateTimeInsertFromDate and DateTimeUpdateFromDate:
- repo.insert(storedEntity) is refused: "Type 'Utc' is not assignable to type 'Utc & Brand<"Override">'".
- repo.insert({ status, note }) without the id and times is refused: "missing the following properties ... id, createdAt, updatedAt".
- A model whose id is GeneratedByApp and whose createdAt is a plain Schema.DateTimeUtcFromDate compiles with the whole entity passed to both insert and update.
- **Id made by:** The field's declaration decides, and in every case the value is made before the call or by the database, never inside the repository.
- Application, before the write: UuidV4Insert, UuidV7Insert. The documented call is `Group.insert.makeEffect({ name, slug, notes: null }).pipe(Effect.flatMap(repo.insert), ...)`, commented "`Group.insert.makeEffect` fills in the generated id and timestamps using the Effect clock" (10_basics.ts:113-124).
- Database: GeneratedByDb, which is "omitted from `insert`, `update`, `jsonCreate`, and `jsonUpdate`". makeRepository requires the id column to be in the update variant (the Id constraint, SqlModel.ts:37), so a database-made id has to be a Field or FieldExcept(["insert"]) rather than GeneratedByDb. The library's MySQL test does this: `id: Schema.Int.pipe(Model.FieldExcept(["insert"]))`.
- The caller may hand its own id: a run of Order.insert.makeEffect({ id: "my-own-id", status: "open" }) kept it. An own time has to be marked with Model.Override.
- **Update accepts:** The model's whole update variant, S["update"]["Type"], which holds the id. It is not a partial: with `note` left out, tsc refused `Order.update.makeEffect({ id, status })` with "Property 'note' is missing". The documented example is `Group.update.makeEffect({ id, name })` (10_basics.ts:126-131), and it is that short only because every other updatable field of that model is excluded from the update variant or has a default.

The SQL is `update <table> set ${sql.update(request, [idColumn])} where ${withSoftDeleteFilter(sql`${sql(idColumn)} = ${request[idColumn]}`)} returning *` (SqlModel.ts:147-150). The only predicate besides the id is the optional `softDeleteColumn is null`. There is no parameter for a condition such as an expected status. For anything else the docs say: "For queries the repository does not cover, combine the `sql` tag with `SqlSchema` to decode the rows using the model schema" (10_basics.ts:105-106).
- **Many at once:** makeRepository: none, one record per call. makeResolvers (the v3 makeDataLoaders, renamed) batches concurrent requests: insert, insertVoid, findById and delete, with no update resolver (SqlModel.ts:249-282). Its insert runs one statement, `insert into ... ${sql.insert(request).returning("*")}` (line 312), except on MySQL.

Below the repository there are SQL fragments: `insert` takes `Arr.NonEmptyReadonlyArray<Record<string, unknown>>` or one record (Statement.ts:585-590). `updateValues(value: Arr.NonEmptyReadonlyArray<Record<string, unknown>>, alias: string)` is documented "Update multiple rows. ... Not supported in sqlite" (Statement.ts:598-611). The test shows `UPDATE people SET name = data.name FROM ${sql.updateValues([{ name: "Tim" }, { name: "John" }], "data")}`. The caller writes the join and any per-row condition in SQL.
- **Answers:** insert and update return the stored record decoded with the full model (S["Type"]). insertVoid, updateVoid and delete return void. No write returns a count.

When update matches no row it does not fail with a typed error: `Effect.catchTag("NoSuchElementError", Effect.die)` (SqlModel.ts:161) turns it into a defect. The docs' own example reads the row first for that reason: "Ensure the user exists first, so a missing id fails with the domain error instead of a defect." updateVoid gives no sign that nothing matched (SqlModel.ts:169-185).
- **Cited:** repos/effect/packages/effect/src/sql/SqlModel.ts:35-79 (contract), :91-115 (insert), :130-185 (update), :237-282 (resolvers); repos/effect/ai-docs/src/40_sql/10_basics.ts:24-46, 96-131; repos/effect/ai-docs/src/51_http-server/fixtures/server/Users.ts (Users.update); repos/effect/packages/sql/mysql2/test/Model.integration.test.ts:7-13; repos/effect/packages/effect/src/sql/Statement.ts:585-611; repos/effect/packages/sql/pg/test/Client.integration.test.ts:67-80; rename in repos/effect/migration/v3-to-v4.md:8355. Experiment files: scratchpad/repoContracts-ts/exp/t.ts and r.ts

#### Effect 4.2.1: Model.Class, its variants and field helpers (vendored source; marked @stability unstable)

- **Create accepts:** One field declaration yields six schemas: `variants: ["select", "insert", "update", "json", "jsonCreate", "jsonUpdate"], defaultVariant: "select"` (Model.ts:37-40). Purpose, from the module's doc comment: "A model keeps one field declaration as the source of truth and derives variants for selecting, inserting, updating, and JSON encoding. This is useful when the database shape is not exactly the same as the public API shape, such as generated ids, audit timestamps, nullable columns, private fields". Group is "schema used for selects", Group.insert "schema used for inserts", Group.update "schema used for updates", and the json ones "used for json api". So a new record is a separate type from the entity, derived from the same declaration.
- **Id made by:** Per helper:
- GeneratedByDb: in select and json only. The v3 `Generated` is "Renamed and now read-only".
- GeneratedByApp: "a value generated by the application and present in database variants and the read JSON variant, but omitted from JSON create and update variants". No default, so the caller must supply it on insert and on update.
- UuidV4Insert, UuidV7Insert: "a string UUID v7 that is generated on inserts". select, insert, update and json all hold the id; the insert variant has a constructor default. The caller may hand its own.
- DateTimeInsert: "inserted as the current DateTime.Utc ... omitted from updates".
- DateTimeUpdate: "set to the current DateTime.Utc on updates and inserts".
Both time helpers have an overridable default: Override "Marks a value as an explicit override for fields that otherwise use an overrideable default".
- **Update accepts:** The update variant is a full schema of the updatable fields, with the id in it when the id field is declared for update. FieldExcept applies "a schema to every variant except the supplied keys", so `slug: Schema.NonEmptyString.pipe(Model.FieldExcept(["update", "jsonUpdate"]))` makes a field immutable after creation. FieldOnly applies "a schema only to the supplied variants". No variant states a condition on the current row.
- **Many at once:** none in Model itself; it only defines schemas
- **Answers:** Not a write. SqlModel's insert and update decode the returned row with the select variant, which is the model class.
- **Cited:** repos/effect/packages/effect/src/schema/Model.ts:2-10, 28-40, 84-121, 152-168, 198-206, 208-253 (GeneratedByDb), 273-288 (GeneratedByApp), 531-547 (DateTimeInsert), 634-652 (DateTimeUpdate), 889-947 (UuidV7Insert); repos/effect/packages/effect/src/schema/VariantSchema.ts:636-674 (Overrideable); repos/effect/migration/annotations/effect__sql__Model.yaml ("Model#Generated")

#### Drizzle ORM 1.0.0-rc.6, the query builder (vendored source, pg-core)

- **Create accepts:** Plain fields typed as a new-record type inferred from the table: `values(value: PgInsertValue<TTable, ...>)` or an array of them, where PgInsertValue maps `InferInsertModel<TTable>` and each field may also be SQL.

What the insert type makes optional (operations.ts:9-26, table.ts:187-231): a column is required only when it is NOT NULL and has no default. A nullable column or one with a default is optional. Generated columns and identity 'always' columns are left out. `.default()` and `$defaultFn()` both set hasDefault: "columns *with* `default` are optional on insert". An object of the select type is not refused for carrying an id, unless a column is generated or identity 'always'; that last point is my reading of the types, not a compiled test.
- **Id made by:** Any of three, by column declaration. The database: a `default` clause or identity. The library at write time: `$defaultFn`, "The function will be called when the row is inserted, and the returned value will be used as the column value". The application: it puts the id in values(), as in the doc example `.values({ id: 1, brand: 'BMW' })`. An identity 'always' column needs `.overridingSystemValue()` first.
- **Update accepts:** Changed fields plus a filter: `set(values: PgUpdateSetSource<TTable>)`, where every key is optional, then `where(where: SQL | undefined)`. The condition on the current row is one more term of where; the doc example is `await db.update(cars).set({ color: 'red' }).where(and(eq(cars.color, 'green'), eq(cars.brand, 'BMW')))`. The where call is optional in the types. An empty set throws 'No values to set', and undefined values are skipped (utils.ts:511-531). `$onUpdateFn` fills a column on update when no value is given.
- **Many at once:** Create: values([...]) in one statement; an empty array throws 'values() must be called with at least one value'. Update with per-record values: none on this builder; one set applies to every matched row. The nearest typed forms are `.from(...)` with SQL written by hand, and an upsert, `.onConflictDoUpdate({ target, set, setWhere })`. For a dedicated bulk update see the next entry.
- **Answers:** Without returning(), the driver's own result: `TReturning extends undefined ? PgQueryResultKind<TQueryResult, never> : TReturning[]`. With `.returning()`, an array of rows: "Calling this method will return the specified fields of the updated rows. If no fields are specified, all fields will be returned." An unmet condition therefore shows as an empty array.
- **Cited:** repos/drizzle/drizzle-orm/src/pg-core/query-builders/insert.ts:42-54, 143-173, 327-335, 426-446; repos/drizzle/drizzle-orm/src/pg-core/query-builders/update.ts:70-82, 116-132, 403, 580-640; repos/drizzle/drizzle-orm/src/table.ts:187-239; repos/drizzle/drizzle-orm/src/operations.ts:9-26; repos/drizzle/drizzle-orm/src/column-builder.ts:315-364; repos/drizzle/drizzle-orm/src/utils.ts:511-531

#### Drizzle ORM 1.0.0-rc.6, the bulk methods of Drizzle's own Postgres driver, drizzle-orm/postgres and drizzle-orm/postgres/effect (vendored source, new in rc.6)

- **Create accepts:** An array of the same new-record type: `bulkInsert<TTable extends PgTable>(table: TTable, rows: readonly PostgresBulkInsertValue<TTable>[], options?)`, with `PostgresBulkInsertValue<TTable> = InferInsertModel<TTable>`. Example: `await db.bulkInsert(users, [{ name: 'John' }, { name: 'Jane' }])`.
- **Id made by:** As for insert: "filling `$defaultFn` / `$onUpdateFn` like `db.insert(...)`. A cell a row leaves out gets the column's database default".
- **Update accepts:** Rows holding the key columns plus the changed fields, and the key named in options: `bulkUpdate(table, rows: readonly PostgresBulkUpdateValue<TTable, TBy>[], options: { by })`. Example: `await db.bulkUpdate(users, [{ id: 1, name: 'John' }, { id: 2, name: 'Jane' }], { by: users.id })`. `by` takes one column or a list.

There is no where option. The generated SQL is `update t set c = u.c, … from unnest($1::…[], …) u(cols…) where t.k = u.k`, all `by` columns joined with `and`. So a second `by` column acts as a per-row equality condition, but a `by` column is excluded from SET, so such a call cannot test a status and change that same status (utils.ts:262-263).
- **Many at once:** This entry is the bulk form. "Every row must set the same columns, except for the ones filled by `$onUpdateFn`"; a row that misses a column others set throws. "Atomic by default: rows are split into chunks pipelined in one transaction - pass `atomic: false` to commit per chunk". From the driver's comment: "a key appearing TWICE in one call is indeterminate".
- **Answers:** PostgresBulkResult, which is Omit<QueryResult<never>, 'metrics' | 'debug'>: rows is typed never, and rowCount is the count (the empty-input value is `{ rows: [], columns: [], rowCount: 0, command: 'UPDATE' }`). "rowCount = rows actually updated — keys that match nothing simply don't count." The low-level driver has a `returning` option, but Drizzle's option type picks only 'chunk' | 'atomic' | 'onProgress' | 'timeout' | 'signal', so stored rows are not returned through db.bulkUpdate.
- **Cited:** repos/drizzle/changelogs/drizzle-orm/1.0.0-rc.6.md:177, 187; repos/drizzle/drizzle-orm/src/postgres/driver-core.ts:132-178; repos/drizzle/drizzle-orm/src/postgres/effect/driver.ts:140-187; repos/drizzle/drizzle-orm/src/postgres/session.ts:32-65, 248-260; repos/drizzle/drizzle-orm/src/postgres/utils.ts:239-316; repos/drizzle/postgres/src/connection.ts:2634-2701

#### Prisma Client, Prisma ORM v7 docs (npm's latest tag for @prisma/client was 7.10.1 on 2026-12-24)

- **Create accepts:** A generated new-record type: `create({ data })`, data being `XOR<UserCreateInput, UserUncheckedCreateInput>`. "Fields that are marked as optional or have default values in the datamodel are optional." It also takes relation fields: "It also includes relation fields which lets you perform (transactional) nested inserts." The Unchecked type takes the foreign key directly; its printed example is `type PostUncheckedCreateInput = { id?: number; title: string; content?: string | null; authorId: number; }`. Example call: `prisma.user.create({ data: { email: "alice@prisma.io" } })`.
- **Id made by:** The schema decides. The database for `@default(autoincrement())`; Prisma itself for `@default(uuid())`: "Implemented by Prisma ORM and therefore not 'visible' in the underlying database schema". The caller may hand its own: `id?` is in the Unchecked type, and the docs speak of the case "If you pre-compute IDs (e.g., using UUIDs)".
- **Update accepts:** Changed fields with a filter, as two calls.
- update({ where: UserWhereUniqueInput, data: UserUpdateInput }) for one row. A non-unique condition can go into where: "The generated type `UserWhereUniqueInput` on `where` exposes all fields on the model, not just unique fields. You must specify at least one unique field in your `where` statement outside of boolean operators, and you can specify any number of additional unique and non-unique fields." Doc example for optimistic concurrency: `prisma.user.update({ where: { id: user.id, version: user.version }, data: { city: "Berlin", version: { increment: 1 } } })`.
- updateMany({ where: UserWhereInput, data }), used by the concurrency guide with an id and a version in where, followed by `if (seats.count === 0) { throw ... }`.
- **Many at once:** Create: createMany({ data: [...] }) and createManyAndReturn({ data: [...] }) (the latter on PostgreSQL, CockroachDB, SQLite). You "cannot create or connect relations" inside them. Update with per-record values: none; updateMany and updateManyAndReturn take one `data` for every match. Several update calls can be put in `$transaction([...])`, "run multiple operations as a single, atomic operation".
- **Answers:** create and update return the stored record (shaped by select, include, omit). update throws PrismaClientKnownRequestError P2025 "if the record to update does not exist". createMany and updateMany return `{ count }`. createManyAndReturn and updateManyAndReturn return an array of records; for the former "the order of elements returned ... is not guaranteed".
- **Cited:** https://www.prisma.io/docs/orm/v7/reference/prisma-client-reference (sections create, update, createMany, createManyAndReturn, updateMany, updateManyAndReturn, "Filter on non-unique fields with UserWhereUniqueInput", "Optimistic concurrency control on updates"); https://www.prisma.io/docs/orm/v7/prisma-client/type-safety ("Generated UncheckedInput types"); https://www.prisma.io/docs/orm/v7/prisma-client/queries/transactions ("Optimistic concurrency control", "Scenario: Pre-computed IDs"); https://www.prisma.io/docs/orm/v7/reference/prisma-schema-reference (uuid()). Read 2026-12-24

#### Prisma ORM 8 client (GitHub release v8.0.1, 2026-12-22, "the first stable release of Prisma 8"; a different client API from v7)

- **Create accepts:** Plain fields of a new record, with no data wrapper: `await db.orm.public.Tag.create({ label: 'typescript-2' })`. On PostgreSQL "you may leave out any field your contract gives a default or generates a value for on create, including the id. Passing an explicit id is accepted. Nullable fields can be left out too. Every other field is required".
- **Id made by:** The database or the ORM, by the contract. The docs distinguish ids "generated by the ORM, such as `uuid()`" from "A value the database fills in, such as an auto-increment id". The caller may hand its own: "Passing an explicit id is accepted."
- **Update accepts:** Changed fields after a filter: `db.orm.public.User.where({ id: bobId }).updateFirst({ displayName: 'Bob Updated' })`. Any condition goes into where(), and further where() calls are ANDed. The value may also be a callback that reads the current row, for example `(o, { fns }) => ({ amount: fns.add(o.amount, 1) })`. A filter is mandatory: without one the call does not compile on SQL databases, and an empty one throws `ORM.WHERE_MISSING`.
- **Many at once:** Create: createAll([...]) (rows back) and createAndCount([...]) (count back), with an optional `{ onConflict: 'skip', conflictOn? }`. Update with per-record values: none found on the reference page; updateAll and updateAndCount apply one change to every matched row (a callback can compute it from the row's own columns).
- **Answers:** create: the inserted row. createAll and updateAll: the rows. createAndCount and updateAndCount: a plain number. updateFirst: "The updated row, or `null` if none matched", so an unmet condition is a null and not an exception.
- **Cited:** https://www.prisma.io/docs/orm/reference/orm-client (sections where, create, createAll, createAndCount, updateFirst, updateAll, updateAndCount, "Write methods"); https://www.prisma.io/docs/orm/fundamentals/writing-data ("Write many records"); https://github.com/prisma/orm/releases/tag/v8.0.1. Read 2026-12-24

#### TypeORM 1.1.4 (source and docs at the tag; released 2026-12-03)

- **Create accepts:** Two ways.
- Entity: `save<T extends DeepPartial<Entity>>(entity: T, options?): Promise<T & Entity>`, "Saves a given entity in the database. If entity does not exist in the database then inserts, otherwise updates." The type is a deep partial, so an entity or loose fields both compile. `repository.create({...})` only builds the instance in memory.
- Plain fields: `insert(entity: QueryDeepPartialEntity<Entity> | QueryDeepPartialEntity<Entity>[]): Promise<InsertResult>`, "executes a primitive operation without cascades, relations and other operations included ... Does not check if entity exist in the database".
Both types make every property optional, so a missing required field is not a compile error (QueryPartialEntity.ts).
- **Id made by:** By the column decorator. `@PrimaryGeneratedColumn()` uses the database's auto-increment, sequence or identity; `@PrimaryGeneratedColumn("uuid")` generates a uuid: "You don't have to manually assign its value before save". With @PrimaryColumn() the application supplies it. `repository.create({ id: 1, ... })` shows a caller's id. @CreateDateColumn, @UpdateDateColumn and @VersionColumn are set automatically.
- **Update accepts:** Two ways.
- Whole entity: save(entity); "Also supports partial updating since all undefined properties are skipped." No parameter for a condition on the current row.
- Criteria plus changed fields: `update(criteria: string | string[] | number | ... | FindOptionsWhere<Entity> | FindOptionsWhere<Entity>[], partialEntity: QueryDeepPartialEntity<Entity>, options?): Promise<UpdateResult>`. Doc example: `await repository.update({ age: 18 }, { category: "ADULT" }) // executes UPDATE user SET category = ADULT WHERE age = 18`. A condition on the current row is another property of the criteria object. "Does not check if entity exist in the database."
- **Many at once:** Create: insert([...]) or save([...]). Update with per-record values: `save([category1, category2, category3])`, "It saves all given entities in a single transaction"; a `chunk` option "Breaks save execution into chunks of a given size". It has no per-record condition. update() with an array of conditions ORs them and applies one set of values. upsert([...], ["externalId"]) takes per-record values keyed by a conflict column.
- **Answers:** save returns the saved entity or entities. insert returns InsertResult (`identifiers`, `generatedMaps`, `raw`). update returns UpdateResult with `affected?: number`, "Number of affected rows/documents. Not all drivers support this", plus `raw`, which holds rows when `{ returning: [...] }` is passed on a driver that supports it.
- **Cited:** https://github.com/typeorm/typeorm/blob/1.1.4/packages/typeorm/src/repository/Repository.ts lines 177-228 (save), 355-368 (insert), 370-401 (update); .../packages/typeorm/src/query-builder/QueryPartialEntity.ts; .../query-builder/result/UpdateResult.ts and InsertResult.ts; .../repository/SaveOptions.ts; docs at https://github.com/typeorm/typeorm/blob/1.1.4/apps/website/docs/working-with-entity-manager/6-repository-api.md lines 95-173 (published at https://typeorm.io/docs/working-with-entity-manager/repository-api, version 1.x) and .../docs/entity/1-entities.md lines 105-182

#### MikroORM 7.2.16 (source and docs at the tag; released 2026-12-18)

- **Create accepts:** Two ways.
- Entity through the unit of work: `em.create(Author, {...})` takes `RequiredEntityData<Entity>` and returns the entity, which is "automatically marked for persistence"; `em.persist(entity)` then `em.flush()` writes it.
- Direct: `insert(entityName, data?: NoInfer<RequiredEntityData<Entity> | Entity>, options): Promise<Primary<Entity>>`, "Fires native insert query. Calling this has no side effects on the context (identity map)". It takes either the new-record type or a whole entity.
What RequiredEntityData makes optional: "Properties with defaults, nullable types, `Opt` brand, or `[OptionalProps]` declaration are optional", and in the type the primary key too (ProbablyOptionalProps includes PrimaryProperty<T>).
- **Id made by:** Either side. The caller may hand it: "primary key value provided, will be added to the identity map" with `em.create(Author, { id: 1, ... })`. If not given, the database makes it at flush: "If you called `em.persist()` an entity without the primary key value, the `em.findOne()` call would detect it as well and flush automatically to get the value first". The docs also mention generating "the primary key via property initializer, e.g. with `uuid.v4()`", which is the application, before the write.
- **Update accepts:** Two ways.
- Managed entity: change its properties (or em.assign(entity, data)) and flush. "Only the fields that actually changed are updated." The condition on the current row is declared on the entity, not passed by the caller: a `version: true` property, or `@Property({ concurrencyCheck: true })`, whose originally loaded value goes into the WHERE (`cond[key] = changeSet.originalEntity![key]`). A mismatch throws OptimisticLockError. A concurrencyCheck entity must change at least one of its checked fields in the update, or the same error is thrown.
- Direct: `nativeUpdate(entityName, where: FilterQuery<Entity>, data: EntityData<Entity>, options): Promise<number>`. The condition is part of where.
- **Many at once:** Create: `insertMany(entityName, data?: RequiredEntityData<Entity>[] | Entity[]): Promise<Primary<Entity>[]>`, or many persisted entities in one flush. Update with per-record values: flush batches them, "only one query per given operation (create/update/delete) will be executed", shown as `update user set name = case when (id = 1) then ... end where id in (1, 2, 3, 4, 5)`. Per-record version or concurrency values go into that batch's conditions; when fewer rows change than expected, OptimisticLockError is thrown (ChangeSetPersister.ts). upsertMany([...]) takes per-record values keyed by a unique field.
- **Answers:** flush returns void and fills the entity in place. insert returns the primary key, insertMany the primary keys. nativeUpdate returns `res.affectedRows`, a count. upsert and upsertMany return entities.
- **Cited:** https://github.com/mikro-orm/mikro-orm/blob/v7.2.16/packages/core/src/EntityManager.ts lines 2263-2270 (insert), 2375-2382 (insertMany), 2438-2477 (nativeUpdate), 2670-2716 (create), 2925-2993 (persist, flush); .../packages/core/src/typings.ts lines 761-823; .../packages/core/src/unit-of-work/ChangeSetPersister.ts lines 333-398; docs .../docs/docs/entity-manager.md ("Batch inserts, updates and deletes", upsert), .../docs/docs/unit-of-work.md ("Entities with explicit primary key", "How MikroORM Detects Changes"), .../docs/docs/transactions.md ("Optimistic Locking", "Concurrency Checks"); published at https://mikro-orm.io/docs/entity-manager, version 7.2

#### Kysely 0.29.10 (source and docs at the tag; released 2026-12-17)

- **Create accepts:** Plain fields typed as a new-record type: `insertInto('person').values(person)`, with `NewPerson = Insertable<PersonTable>`. The docs' own repository example is `export async function createPerson(person: NewPerson)`.

Three types come from one table interface: `Person = Selectable<PersonTable>`, `NewPerson = Insertable<PersonTable>`, `PersonUpdate = Updateable<PersonTable>`; "These wrappers make sure that the correct types are used in each operation." "Columns that are generated by the database should be marked using the `Generated` type. This way they are automatically made optional in inserts and updates." A per-operation type is `ColumnType<SelectType, InsertType, UpdateType>`, for example `created_at: ColumnType<Date, string | undefined, never>`.
- **Id made by:** The database when the column is `Generated<S>` = ColumnType<S, S | undefined, S>, where the caller may still hand its own. `GeneratedAlways<S>` = ColumnType<S, never, never> forbids it. An id that is not marked is required from the application. The part of Kysely read here has no value generator of its own.
- **Update accepts:** Changed fields plus a filter: `updateTable('person').set(updateWith).where('id', '=', id)`, with `updateWith: PersonUpdate`. Every key of Updateable is optional, and keys whose update type is never are dropped. A condition on the current row is a further `.where(...)` call. The docs' repository example is `updatePerson(id: number, updateWith: PersonUpdate)`.
- **Many at once:** Create: "you can insert multiple rows by providing an array", `.values([{...}, {...}])`. Update with per-record values: no dedicated call found; the builder offers `.from(table)` with `.whereRef(...)`, where the caller builds the source expression.
- **Answers:** insert: InsertResult with `insertId` (undefined on PostgreSQL) and `numInsertedOrUpdatedRows`. update: UpdateResult with `numUpdatedRows: bigint`. With `.returning(...)` or `.returningAll()`, the rows. In the docs' repository example createPerson returns the stored row (`.returningAll().executeTakeFirstOrThrow()`), and updatePerson returns nothing.
- **Cited:** https://github.com/kysely-org/kysely/blob/v0.29.10/site/docs/getting-started/snippets.ts lines 20-82, 106-111, updatePerson in repositoryCode (published at https://kysely.dev/docs/getting-started); .../src/util/column-type.ts lines 57-64, 169-199; .../src/query-builder/insert-query-builder.ts lines 90-192, 268; .../src/query-builder/update-query-builder.ts lines 213-250, 584-590, 750-752; .../src/query-builder/update-result.ts; .../src/query-builder/insert-result.ts; .../src/parser/update-set-parser.ts lines 17-28

Unverified in this family:

- TypeORM: whether save(entity) puts the @VersionColumn value into the UPDATE's WHERE. The docs read only say the version is set automatically on save; I did not trace the save path.
- TypeORM: who generates the value of @PrimaryGeneratedColumn("uuid") (the library or the database) for each driver. The docs page says only that it is generated.
- Prisma 7: the printed body of the checked <Model>CreateInput type, that is, whether it drops an autoincrement id where the Unchecked type keeps `id?`. The docs pages read show only the Unchecked type's body.
- Prisma 8 and Kysely: "no bulk update with per-record values" means none was found on the pages and files cited, not a search of the whole library.
- Drizzle bulk methods and the guarded-update answers of every tool were read in source and docs, not run against a database. Only the Effect type checks and Model.insert.makeEffect calls were run.
- Drizzle: that a select-type object is accepted by values() was read from the types, not compiled.
- The @prisma/client 7.10.1 on npm and the GitHub release v8.0.1 were both seen on 2026-12-24; which of the two most projects use is not established.

### Family: Languages and tools that give a new record its own type (Diesel, SeaORM, Ecto, sqlc, jOOQ, Exposed)

Only two of the six give a new record its own named type in the examples I read: Diesel, where you write a NewPost struct by hand, and sqlc, which generates one CreateXParams struct per query. SeaORM uses one ActiveModel type for both writes and marks each field Set, Unchanged or NotSet. Ecto uses the same struct with a nil id, or a changeset. jOOQ uses the same record class with some fields not set, and Exposed uses a block of column assignments. (a) The example create in all six leaves out the id. For integer keys the database makes it. For UUID keys, Ecto's SQL adapter and Exposed's UuidTable make it in the application process at write time, and the caller may still hand in its own id in every tool. (b) An update names only the fields that change in every tool; Diesel is the one whose guide also shows passing a whole entity struct to set, which writes every column except the key. "Only if the row is still in this status" is written as an ordinary WHERE in Diesel, SeaORM, Ecto's update_all, sqlc, jOOQ and Exposed's DSL; Ecto and jOOQ also offer a version-column lock on the record itself. (c) Every tool has a bulk create, but a bulk update with different values per record is less even: Diesel (new in 2.4.0), sqlc (:batchexec), jOOQ (batchUpdate) and Exposed (BatchUpdateStatement) have one, while I found none in the SeaORM and Ecto pages I read. Of those four, only sqlc can carry a separate condition per record, because each batch item fills the parameters of the query's own WHERE; Diesel's batch form forbids filter outright. (d) A create usually answers the stored row or its id, and an update answers either the stored row or a count of affected rows, with the caller choosing which. The mainstream here is: a create value without the id and database-made times, an update of the changed fields plus a filter, and an answer that is the stored row or a count.

#### Diesel (Rust), API docs 2.4.1; guides on diesel.rs (they link to the 2.4.x API docs)

- **Create accepts:** A separate new-record type, written by hand. The guide says: "We'll want a struct to use for inserting a new record." It then shows `#[derive(Insertable)] #[diesel(table_name = posts)] pub struct NewPost<'a> { pub title: &'a str, pub body: &'a str }`. The read struct is `pub struct Post { pub id: i32, pub title: String, pub body: String, pub published: bool }`, so NewPost leaves out the id and the defaulted `published`. The call is `diesel::insert_into(posts::table).values(&new_post)`. Plain column values are accepted too: `.values((name.eq("Tess"), hair_color.eq("Brown")))`. A None field on insert means DEFAULT: "If one of the fields is None, the default value will be inserted for that field."
- **Id made by:** The database, in the guide's examples. Times too: "With Diesel, you typically won't set those values in Rust. Typically these columns get set with DEFAULT CURRENT_TIMESTAMP, and a trigger is used to change updated_at on updates." The caller may hand its own id: the inserts guide shows `(id.eq(1), name.eq("Sean"))`.
- **Update accepts:** A target with a filter, plus the changes: "An update statement is constructed by calling diesel::update(target).set(changes)." Example: `diesel::update(posts).filter(publish_at.lt(now)).set(draft.eq(false)).execute(conn)`. A condition on the current row is one more `.filter(...)`. `set` takes column values, a tuple, or a struct that derives AsChangeset. That struct may be a partial form (`PostForm { title: Option<&str>, body: Option<&str> }`) or the whole entity: "The SQL will set every field present on the Post struct except for the primary key." A None field: "By default, any Option fields on the struct are skipped if their value is None. If you would like to assign NULL to the field instead, you can annotate your struct with #[diesel(treat_none_as_null = true)]." The other way to write NULL is a field of type Option<Option<T>>. Save-the-object form: `foo.save_changes(&conn)` "is equivalent to update(&foo).set(&foo).get_result(&conn)"; it carries no extra condition.
- **Many at once:** Create: "If we want to insert more than one row at a time, we can do that by passing a &Vec or slice of any of the forms used above." On backends with DEFAULT "the data will be inserted in a single query". Update with per-record values: `diesel::update(users::table).set(&users_batch).execute(connection)`, where each struct derives AsChangeset and Identifiable. No per-record condition: "You cannot call filter, since a special WHERE clause will be auto-generated instead. The WHERE clause will use the PRIMARY KEY as an identifier to apply the changes." The changelog lists it under 2.4.0 (2026-11-13): "Add support for Batch-Update for PostgreSQL, MySQL and SQLite".
- **Answers:** The caller picks. `execute` answers a count: `fn execute(self, conn: &mut Conn) -> QueryResult<usize>`, "returning the number of rows affected". `get_result` / `get_results` answer the stored rows through RETURNING, and `.returning(id)` answers one column. A conditional update that matches nothing: "receiving 0 rows from get_result is considered an error condition by default"; `.optional()` turns that into None.
- **Cited:** https://diesel.rs/guides/getting-started (NewPost, Post); https://diesel.rs/guides/all-about-inserts/ ; https://diesel.rs/guides/all-about-updates/ ; https://docs.rs/diesel/latest/diesel/prelude/derive.AsChangeset.html (2.4.1); https://docs.rs/diesel/latest/diesel/fn.update.html (2.4.1, section Batch Update); https://docs.rs/diesel/latest/diesel/query_dsl/trait.SaveChangesDsl.html (2.4.1); https://docs.rs/diesel/latest/diesel/query_dsl/trait.RunQueryDsl.html ; https://raw.githubusercontent.com/diesel-rs/diesel/main/CHANGELOG.md. Pages read 2026-12-24.

#### SeaORM (Rust), docs version 2.0.x (pages last updated 2026-11-09); API docs sea-orm 2.0.4

- **Create accepts:** Not the entity (Model) and not an insert-only type, but the ActiveModel, one editable type used for both insert and update. The trait docs call Model / ActiveModel "the row struct and its editable counterpart". Each field holds an ActiveValue: `pub enum ActiveValue<V> { Set(V), Unchanged(V), NotSet }`. Set is "a value that's explicitly set by the application and sent to the database"; Unchanged is "an existing, unchanged value from the database"; NotSet is "an undefined value (nothing is sent to the database)". Create: `let pear = fruit::ActiveModel { name: Set("Pear".to_owned()), ..Default::default() /* all other attributes are NotSet */ }; let pear: fruit::Model = pear.insert(db).await?;`.
- **Id made by:** The database when the id is NotSet: "we use `NotSet` to let the database automatically generate an `id`". The caller may hand its own: `cake::ActiveModel { id: ActiveValue::set(2), name: ... }`. Times can be filled by the tool's hook just before the write: the ActiveModelBehavior docs show `before_save` with `if insert && self.created_at.is_not_set() { self.created_at = Set(chrono::Utc::now()); } self.updated_at = Set(chrono::Utc::now());`.
- **Update accepts:** An ActiveModel in which only the Set fields are written: "If you want to save the model back into the database, you need to convert it into an ActiveModel first. The generated query will only include the Set attributes." Example: `let mut pear: fruit::ActiveModel = pear.unwrap().into(); pear.name = Set("Sweet pear".to_owned()); // SQL: UPDATE "fruit" SET "name" = 'Sweet pear' WHERE "id" = 28`. A whole write needs `pear.reset_all()`. Condition on the current row, for one record: `fruit::Entity::update(orange).validate()?.filter(fruit::Column::Name.contains("orange")).exec(&db)`, which gives `WHERE "fruit"."id" = $2 AND "fruit"."name" LIKE $3`. For a set of rows: `Fruit::update_many().col_expr(fruit::Column::CakeId, Expr::value(1)).filter(fruit::Column::Name.contains("Apple")).exec(db)`. There is also `save`: "Insert if primary key is NotSet; Update if primary key is Set or Unchanged".
- **Many at once:** Create: `Fruit::insert_many([apple, orange]).exec(db)`, one statement with `VALUES ($1), ($2)`. Update: `update_many()` gives every matched row the same SET. A bulk update with per-record values: none found on the Update page or among the EntityTrait methods.
- **Answers:** `insert` answers the stored Model: "get back a fresh Model. Its value is retrieved from database, so any auto-generated fields will be populated." `Entity::insert(..).exec` and `insert_many(..).exec` answer `last_insert_id`; `exec_with_returning` answers the Models. `update` answers the stored Model. `update_many().exec` answers `UpdateResult { rows_affected: u64 }`, and its `exec_with_returning` answers the Models. For a single update run without RETURNING, a miss is an error: "Returns DbErr::RecordNotUpdated if no row matches."
- **Cited:** https://www.sea-ql.org/SeaORM/docs/basic-crud/insert/ ; https://www.sea-ql.org/SeaORM/docs/basic-crud/update/ ; https://www.sea-ql.org/SeaORM/docs/basic-crud/save/ ; https://docs.rs/sea-orm/latest/sea_orm/entity/enum.ActiveValue.html ; https://docs.rs/sea-orm/latest/sea_orm/entity/trait.EntityTrait.html ; https://docs.rs/sea-orm/latest/sea_orm/entity/trait.ActiveModelTrait.html ; https://docs.rs/sea-orm/latest/sea_orm/entity/trait.ActiveModelBehavior.html ; https://docs.rs/sea-orm/latest/sea_orm/query/struct.UpdateOne.html ; https://docs.rs/sea-orm/latest/sea_orm/struct.UpdateResult.html (all 2.0.4). Pages read 2026-12-24.

#### Ecto (Elixir), docs and source v3.15.0; id generation from ecto_sql v3.15.0

- **Create accepts:** No separate type for a new record. The create takes the same schema struct with a nil id, or a changeset: `@callback insert(struct_or_changeset :: Ecto.Schema.t() | Ecto.Changeset.t(), opts :: Keyword.t()) :: {:ok, Ecto.Schema.t()} | {:error, Ecto.Changeset.t()}`. "In case a struct is given, the struct is converted into a changeset with all non-nil fields as part of the changeset." Example: `MyRepo.insert(%Post{title: "Ecto is great"})`.
- **Id made by:** It depends on the key type. For `:id` (the default, `{:id, :id, autogenerate: true}`): "it means the database will be responsible for auto-generation of the id". For `:binary_id` the tool makes it at write time: ecto_sql has `def autogenerate(:binary_id), do: Ecto.UUID.bingenerate()`, and the Repo docs say "If your id is generated by your application (typically the case for :binary_id)". The caller may hand its own: the source tests `# Set by user` first, then `# Autogenerated now`, then `# Autogenerated in storage`. Times come from the schema's timestamps `:autogenerate` function, not from the database.
- **Update accepts:** For one record, only a changeset, which writes only the changes: `@callback update(changeset :: Ecto.Changeset.t(), opts :: Keyword.t())`. "A changeset is required as it is the only mechanism for tracking dirty changes. Only the fields present in the changes part of the changeset are sent to the database. Any other, in-memory changes done to the schema are ignored." Example: `post = Ecto.Changeset.change(post, title: "New title")`, then `MyRepo.update(post)`. The row is found by primary key. The public per-record condition is a version check: `Ecto.Changeset.optimistic_lock(:lock_version)`, where a conflict raises Ecto.StaleEntryError. The changeset's general `filters` field is listed among fields that "are private and must not be accessed directly". A free condition on the row, such as a status, goes through a query plus set: `from(p in Post, where: p.id < 10, select: p.visits) |> MyRepo.update_all(set: [title: "New title"])`.
- **Many at once:** Create: `MyRepo.insert_all(Post, [%{title: "My first post"}, %{title: "My second post"}])`. It takes plain maps or keyword lists, and it does not fill every generated value: an `:id` or `:binary_id` key is handled by the adapter or storage, but "any other primary key type or autogenerated value, like Ecto.UUID and timestamps, won't be autogenerated when using insert_all/3. You must set those fields explicitly." Update: `update_all` applies one set of update expressions to all matched rows and "will not update autogenerated fields like the updated_at columns". For per-record values the docs show many single updates in one transaction, not one statement: `Enum.reduce(accounts, Multi.new(), fn account, multi -> Multi.update(multi, {:account, account.id}, Account.password_reset_changeset(account, params)) end)`.
- **Answers:** `insert` and `update` answer `{:ok, struct}` or `{:error, changeset}`. The bulk forms answer a count and optional rows: `{non_neg_integer(), nil | [term()]}`. A single update that finds no row: "If the struct cannot be found, Ecto.StaleEntryError will be raised"; `:stale_error_field` turns it into an `{:error, changeset}`. An `update_all` that matches nothing has a count of 0 (inferred from the return type, not run).
- **Cited:** https://ecto.hexdocs.pm/Ecto.Repo.html ; https://ecto.hexdocs.pm/Ecto.Schema.html ; https://ecto.hexdocs.pm/Ecto.Changeset.html ; https://ecto.hexdocs.pm/Ecto.Multi.html (all v3.15.0); https://raw.githubusercontent.com/elixir-ecto/ecto/v3.15.0/lib/ecto/repo/schema.ex:1335-1353 (order of id generation); https://raw.githubusercontent.com/elixir-ecto/ecto/v3.15.0/lib/ecto/changeset.ex:352-357 (private fields); https://raw.githubusercontent.com/elixir-ecto/ecto_sql/v3.15.0/lib/ecto/adapters/sql.ex:187-189. Read 2026-12-24.

#### sqlc (SQL to Go code generator), docs v1.31.1 (what /stable redirected to); the insert, update and annotations pages were also opened at /latest, and the latest release is v1.32.0 of 2026-12-23

- **Create accepts:** A separate generated type, one per query, holding exactly the query's parameters. For `INSERT INTO authors (name, bio) VALUES ($1, $2) RETURNING *` it generates `type CreateAuthorParams struct { Name string; Bio sql.NullString }` and `func (q *Queries) CreateAuthor(ctx context.Context, arg CreateAuthorParams) (Author, error)`. The Params struct has no id because the SQL does not name it. A query with one parameter gets a plain argument instead of a struct: `CreateAuthor(ctx context.Context, bio string) error`.
- **Id made by:** The database in the documented examples (`id BIGSERIAL PRIMARY KEY`). sqlc makes no id itself in these pages; what the caller hands over is whatever the author writes as a parameter in the INSERT, so listing `id` there would make it a Params field (inferred from how Params are generated, not shown in an example).
- **Update accepts:** A generated Params struct per UPDATE query, which mixes the values to set and the values in the filter: `UPDATE authors SET bio = $2 WHERE id = $1` gives `type UpdateAuthorParams struct { ID int32; Bio string }` and `func (q *Queries) UpdateAuthor(ctx context.Context, arg UpdateAuthorParams) error`. The fields written are fixed by the SQL text. A condition on the current row is written in the query's WHERE and becomes one more parameter (inferred from the same mechanism; the docs' example filters by id only). An optional field is done in SQL: `name = coalesce(sqlc.narg('name'), name)`, which gives `Name sql.NullString`. By the meaning of coalesce, a null there keeps the old value, so this form cannot write NULL.
- **Many at once:** Create: `-- name: CreateAuthors :copyfrom` gives `func (q *Queries) CreateAuthors(ctx context.Context, arg []CreateAuthorsParams) (int64, error)` (for PostgreSQL it needs pgx). Update: `:batchexec` runs one query for many parameter sets; the documented example is a delete, `func (q *Queries) DeleteBook(ctx context.Context, bookID []int32) *DeleteBookBatchResults`, and `:batchone` / `:batchmany` show a slice of Params structs. Since each item supplies all the query's parameters, each record can carry its own values and its own condition (inferred; no batch UPDATE example is shown). "This command only works with PostgreSQL using the pgx/v4 and pgx/v5 drivers".
- **Answers:** Chosen per query by its annotation. `:exec` answers only an error. `:execrows` "will return the number of affected rows". `:one` answers one record, `:many` a slice, `:execlastid` the generated number. `:copyfrom` answers `(int64, error)`. `:batchexec` calls `func(int, error)` for each item, so that callback gets no row count.
- **Cited:** https://docs.sqlc.dev/en/v1.31.1/howto/insert.html ; https://docs.sqlc.dev/en/v1.31.1/howto/update.html ; https://docs.sqlc.dev/en/v1.31.1/howto/named_parameters.html ; https://docs.sqlc.dev/en/v1.31.1/reference/query-annotations.html ; release version from https://api.github.com/repos/sqlc-dev/sqlc/releases/latest. Read 2026-12-24.

#### jOOQ (Java), manual and Javadoc "latest", which the manual labels 3.21

- **Create accepts:** No separate type for a new record. The generated record class is used with only some fields set: `BookRecord book = create.newRecord(BOOK); book.setTitle("1984"); book.insert();` runs `INSERT INTO BOOK (TITLE) VALUES ('1984')`. "jOOQ sets only modified values in INSERT statements or UPDATE statements. This allows for default values to be applied to inserted records". The generated DAOs take a whole POJO instead: `void insert(P object)`; the manual says "The official recommendation is to use the DAO type only sparingly."
- **Id made by:** The database in the documented example, read back into the same record: "When store() performs an INSERT statement, jOOQ attempts to load any generated keys from the database back into the record." The caller can set the key on the record, as `book.setId(1)` does in the update example; for an insert this is inferred, not shown.
- **Update accepts:** Two forms. (1) The record, which writes only its modified fields by primary key: `book2.setTitle("Animal Farm"); book2.store(); // UPDATE BOOK SET TITLE = 'Animal Farm' WHERE ID = :id`. `store()` inserts a new record and updates a fetched one; `insert()` and `update()` force one or the other. (2) Set plus where: `create.update(AUTHOR).set(AUTHOR.FIRST_NAME, "Hermann").set(AUTHOR.LAST_NAME, "Hesse").where(AUTHOR.ID.eq(3)).execute();`. A condition on the current row goes in that `where`, or with a record in `int executeUpdate(TableRecord<?> record, Condition condition)`, which runs `UPDATE [table] SET [touched or modified values in record] WHERE [condition]`. Optimistic locking is a setting: with a version or timestamp column "jOOQ adds a WHERE-clause to the UPDATE or DELETE statement"; without one it first runs SELECT .. FOR UPDATE and compares.
- **Many at once:** Create: `Batch batchInsert(TableRecord<?>... records)`. Update with per-record values: `Batch batchUpdate(UpdatableRecord<?>... records)`, "a set of UPDATE queries in batch mode (with bind values) according to UpdatableRecord.update() semantics". Mixed: `create.batchStore(books).execute()`. These are JDBC batches of statements, not one statement. The signatures take no condition per record.
- **Answers:** `store()`, `insert()` and `update()` answer an int: "1 if the record was stored to the database. 0 if storing was not necessary." The generated id is put into the record passed in. `executeUpdate` answers "The number of updated records". A batch answers an `int[]`, one entry per record. The DAO's insert and update answer void. A lost optimistic lock throws DataChangedException.
- **Cited:** https://www.jooq.org/doc/latest/manual/sql-execution/crud-with-updatablerecords/simple-crud/crud-store/ (and crud-insert/, crud-update/); https://www.jooq.org/doc/latest/manual/sql-execution/crud-with-updatablerecords/optimistic-locking/ (and identity-values/, batch-execution-for-crud/); https://www.jooq.org/doc/latest/manual/sql-building/sql-statements/update-statement/ ; https://www.jooq.org/doc/latest/manual/sql-execution/daos/ ; https://www.jooq.org/javadoc/latest/org.jooq/org/jooq/DSLContext.html (executeUpdate, batchStore, batchInsert, batchUpdate); https://www.jooq.org/javadoc/latest/org.jooq/org/jooq/UpdatableRecord.html. Read 2026-12-24.

#### Exposed (Kotlin), help pages 1.6.2; core API reference 1.6.1; source tag 1.6.2

- **Create accepts:** No separate type for a new record. The DSL takes plain column assignments in a block: `StarWarsFilmsTable.insert { it[sequelId] = MOVIE_SEQUEL_ID; it[name] = "The Force Awakens"; it[director] = "J.J. Abrams" }`. The DAO layer creates the entity through the tool: `val movie = StarWarsFilmEntity.new { name = "The Last Jedi"; ... }`, which "schedules the entity for insert in the transaction's cache".
- **Id made by:** Depends on the table class. An IntIdTable has an auto-incrementing database id. A UuidTable makes it in the application: it "automatically generates a random Kotlin Uuid instance on the client side before an insert, as long as a value is not manually assigned to the column during the operation", and v7 is an option (`UuidTable(uuidVersion = UuidVersion.V7)`). The caller may hand its own: `StarWarsFilmEntity.new(id = 2) { ... }`.
- **Update accepts:** DSL: a condition plus the fields to set: `val updatedRowCount = StarWarsFilmsTable.update({ StarWarsFilmsTable.name like "Episode" }) { it[director] = "George Lucas" }`. A condition on the current row is part of that first argument. DAO: assign a property, `movie.name = "..."`; "Exposed stores the change in the entity's state rather than immediately updating the database. The change is flushed to the database at the end of the transaction or before the next SELECT * statement." The DAO update section shows no condition checked in the UPDATE itself: `findSingleByAndUpdate` searches for the entity by a query, then applies the update.
- **Many at once:** Create: `CitiesTable.batchInsert(cityNames) { name -> this[CitiesTable.name] = name }`, over a list of any values, including data classes. Update with per-record values: `BatchUpdateStatement(val table: IdTable<*>)` with `fun addBatch(id: EntityID<*>)`, "the SQL statement that batch updates rows of a table"; it is keyed by id and `addBatch` takes no condition. It is in the API reference, not on the CRUD help page.
- **Answers:** `insert` answers a statement object that has `insertedCount`; `insertAndGetId` answers the id; `insertReturning` / `updateReturning` answer the rows on PostgreSQL and SQLite (MariaDB for insertions and deletions only). `update`: "By default, it returns the number of updated rows." `new` answers the entity. The DAO's batch update, EntityBatchUpdate.execute, "returns the number of updated rows" as one total.
- **Cited:** https://www.jetbrains.com/help/exposed/dsl-crud-operations.html ; https://www.jetbrains.com/help/exposed/dao-crud-operations.html ; https://www.jetbrains.com/help/exposed/dao-table-types.html ; https://www.jetbrains.com/help/exposed/dsl-table-types.html (1.6.2); https://jetbrains.github.io/Exposed/api/exposed-core/org.jetbrains.exposed.v1.core.statements/-batch-update-statement/index.html (1.6.1); https://raw.githubusercontent.com/JetBrains/Exposed/1.6.2/exposed-dao/src/main/kotlin/org/jetbrains/exposed/v1/dao/EntityBatchUpdate.kt. Read 2026-12-24.

Unverified in this family:

- Nothing was compiled or run. Every statement comes from the documentation, API reference or source text.
- None of the six docs has an example that updates a row only if its status column still holds a given value. Each tool's filter form is quoted with the docs' own column (publish_at, name, id); using it for a status is the same mechanism, not a quoted example.
- SeaORM: that there is no bulk update with per-record values rests on the Update page and the EntityTrait and ActiveModelTrait methods at 2.0.4, not on a search of the whole crate.
- Ecto: that there is no single-statement update with per-record values rests on the Ecto.Repo and Ecto.Multi pages. A known workaround with insert_all and on_conflict was seen only as an upsert, and was not checked as a bulk update.
- sqlc: a :batchexec UPDATE with a per-record condition, and an INSERT that takes a caller-made id, are inferred from how parameters are generated. The docs show no example of either.
- sqlc: the quotes are from v1.31.1. The insert, update and annotations pages at /latest showed the same Params examples; the named-parameters page was not opened there. Whether /latest already describes v1.32.0 was not checked.
- jOOQ: whether batchUpdate applies optimistic locking per record was not checked.
- Diesel: the guides carry no version number of their own. The inserts guide links to the 2.4.x API docs.

## The second reading

The result of the workflow `repository-contracts-second-reading`, run over this file as kept at
`L4.138`: two `reviewer`s at `opus medium`, two families of sources each, reopening every cited
source and judging the map's claims that rest on their families. 433,946 tokens, 46 tool calls,
7.3 minutes. The agents', not rerun by the main session but one fact, named in `lab.md`.

### Reader: literature-and-orms

#### The sweeps' entries

- **holds.** Evans, DDD Reference 2015: Create accepts the whole object, through add and remove methods; no separate new-record type
  - What is true: As claimed. The absence of a new-record type holds for the sections read.
  - Shown by: https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf printed p.17: "Provide methods to add and remove objects, which will encapsulate the actual insertion or removal of data in the data store."; p.18: "Create an entire aggregate as a piece"
- **holds in part.** Evans, DDD Reference 2015: Id made by: not stated in the Repositories, Aggregates or Factories sections read
  - What is true: True of those three sections, but the same PDF does speak of it under Entities, printed p.11: "This means of identification may come from the outside, or it may be an arbitrary identifier created by and for the system". So Evans allows either and names no layer.
  - Shown by: Same PDF, printed p.11
- **holds.** Evans, DDD Reference 2015: Update: no update or save method is named; only add, remove and select
  - Shown by: Same PDF, printed p.17: "Provide methods to add and remove objects" and "Provide methods that select objects based on criteria meaningful to domain experts."
- **holds.** Fowler, Repository page and DDD_Aggregate note: Create accepts the whole object; id not stated; no update method on the Repository page
  - Shown by: https://martinfowler.com/eaaCatalog/repository.html: "Objects can be added to and removed from the Repository, as they can from a simple collection of objects"
- **holds.** Fowler, Repository page and DDD_Aggregate note: Update: whole aggregates are loaded or saved, one aggregate per transaction
  - Shown by: https://martinfowler.com/bliki/DDD_Aggregate.html: "you request to load or save whole aggregates. Transactions should not cross aggregate boundaries."
- **holds.** Vernon IDDD_Samples 9b27b117, iddd_identityaccess (Hibernate): Create accepts the whole Tenant with its id: void add(Tenant aTenant)
  - What is true: As claimed. One detail the entry leaves out: the implementation is `this.session().saveOrUpdate(aTenant);`, so add would also update a known instance.
  - Shown by: TenantRepository.java:19 `public void add(Tenant aTenant);`; TenantProvisioningService.java:50-56; HibernateTenantRepository.java, method add
- **holds.** Vernon IDDD_Samples 9b27b117, iddd_identityaccess (Hibernate): Id made by the application through nextIdentity(), plus a hidden database surrogate key
  - Shown by: HibernateTenantRepository.java: `return new TenantId(UUID.randomUUID().toString().toUpperCase());`; Tenant.hbm.xml: `<generator class="native"/>`
- **holds.** Vernon IDDD_Samples 9b27b117, iddd_identityaccess (Hibernate): Update: no update method; load, call the entity, nothing called after; a mapped version column
  - What is true: As claimed. The stale-row refusal is by mapping, not run.
  - Shown by: IdentityApplicationService.java:133-138 `tenant.deactivate();`; Tenant.hbm.xml: `<version column="concurrency_version" name="concurrencyVersion" type="int" />`
- **holds.** Vernon IDDD_Samples 9b27b117, iddd_agilepm and iddd_collaboration: Create accepts the whole Product through save; id from nextIdentity() before construction
  - Shown by: ProductApplicationService.java, newProductWith: `productId = this.productRepository().nextIdentity();` then `new Product(tenantId, productId, ...)` then `this.productRepository().save(product);`; LevelDBProductRepository.java:63-66
- **holds.** Vernon IDDD_Samples 9b27b117, iddd_agilepm and iddd_collaboration: Update accepts the whole aggregate through save; no condition argument; event store refuses a stale version by primary key
  - What is true: As claimed. The LevelDB save has only a tenant lock and shows no version check.
  - Shown by: LevelDBProductRepository.java, save: `uow.lock(lockKey.key());`; EventStoreCalendarRepository.java, save: `aCalendar.mutatedVersion()`; MySQLJDBCEventStore.java: "appending a stale version will fail the pk constraint"
- **holds.** Vernon IDDD_Samples 9b27b117, iddd_agilepm and iddd_collaboration: Many at once: saveAll(Collection<Product>) loops, no per-record condition; all writes void
  - Shown by: ProductRepository.java: `public void saveAll(Collection<Product> aProductCollection);`; LevelDBProductRepository.java: `for (Product product : aProductCollection) { ... this.save(product, uow); }`
- **holds.** Vernon, Implementing DDD (2013) public sample: Create accepts the whole entity with its id; nextIdentity() makes a UUID before the object exists
  - Shown by: https://www.ciscopress.com/content/images/9780321834577/samplepages/0321834577.pdf PDF p.78: "ProductRepository has nextIdentity() generate ProductId as a UUID"; `this.productRepository.add(product);`
- **holds in part.** Vernon, Implementing DDD (2013) and Effective Aggregate Design Part I (2011): Update: whole aggregate, guarded by a version, stale updates rejected
  - What is true: The quote is there. The entry leaves out that Vernon also treats a whole-root version as sometimes unnecessary, PDF p.82: "this may be difficult to manage, and even unnecessary", and describes a tuned mapping, PDF p.50: "By setting our Hibernate mapping optimistic-lock option to false, we make the transaction failure domino effect go away."
  - Shown by: Same PDF p.47: "the client's is considered stale and updates are rejected."; also pp.50 and 82; https://www.dddcommunity.org/wp-content/uploads/files/pdf_articles/Vernon_2011_1.pdf (same version passage)
- **holds.** Vernon, Implementing DDD (2013) public sample: One aggregate per transaction is a rule of thumb
  - Shown by: Same PDF p.51: "Limiting modification to one Aggregate instance per transaction may sound overly strict. However, it is a rule of thumb and should be the goal in most cases."
- **holds.** Microsoft .NET guide and eShop f75cb1d7: Create accepts the whole Order with no caller id: Order Add(Order order)
  - What is true: As claimed. A small slip of form: eShop writes `return this.Id == default;`, while `default(Int32)` is the guide's text.
  - Shown by: eShop IOrderRepository.cs: `Order Add(Order order);`; CreateOrderCommandHandler.cs: `new Order(message.UserId, message.UserName, address, message.PaymentToken)`; Ordering.Domain/SeedWork/Entity.cs, IsTransient
- **holds.** Microsoft .NET guide and eShop f75cb1d7: Id made by a database sequence through EF Hi/Lo, usable before commit; Id has a protected setter
  - What is true: As claimed. The quoted two-argument UseHiLo is the guide's; eShop's line is `.UseHiLo("orderseq");`.
  - Shown by: eShop OrderEntityTypeConfiguration.cs; dotnet/docs infrastructure-persistence-layer-implementation-entity-framework-core.md:344 "This lets you start using the identifiers right away"; Entity.cs `protected set`
- **holds.** Microsoft .NET guide and eShop f75cb1d7: Update: void Update(Order order) marks the entity Modified; status checked in the entity; the cancel handler calls no Update; no concurrency token
  - What is true: As claimed. I searched the Ordering entity configurations for "concurrency" and "rowversion" and found none; I did not search the whole project. This makes eShop a whole-entity save with no guard at the row.
  - Shown by: OrderRepository.cs: `_context.Entry(order).State = EntityState.Modified;`; Order.cs, SetCancelledStatus: `StatusChangeException(OrderStatus.Cancelled);`; CancelOrderCommandHandler.cs
- **holds.** Microsoft .NET guide and eShop f75cb1d7: Add returns the entity, Update void, Buyer Update returns Buyer, SaveEntitiesAsync drops the count
  - Shown by: OrderRepository.cs: `return _context.Orders.Add(order).Entity;`; IBuyerRepository.cs: `Buyer Update(Buyer buyer);`; OrderingContext.cs: `_ = await base.SaveChangesAsync(cancellationToken); return true;`
- **holds.** Protean, Creating Identities Early: Id made by the application or the caller, before the write; the case against a database id
  - What is true: As claimed. The page was read by search for the quoted passages, not whole.
  - Shown by: https://docs.proteanhq.com/latest/patterns/creating-identities-early/: "Auto takes an explicit value and uses it as given."; "A retry cannot be spotted by identity."; "Auto-increment depends on a single sequence."
- **holds in part.** Family summary: The mainstream is whole entity in, id before the insert, load-change-save, rules in the aggregate, and a version for races
  - What is true: "A version for races" is Vernon's, not the whole family's. eShop's Ordering entity configurations have none, Evans and Fowler's pages name none, and the LevelDB save shows only a lock.
  - Shown by: eShop EntityConfigurations folder at f75cb1d7 (no match for concurrency or rowversion); OrderRepository.cs, Update; LevelDBProductRepository.java, save
- **holds.** Spring Data JPA: Create accepts the whole entity through save, persist if new, else merge; new is decided by version, then id
  - Shown by: https://docs.spring.io/spring-data/jpa/reference/jpa/entity-persistence.html: "Without such a Version-property Spring Data JPA inspects the identifier property"; SimpleJpaRepository.java at 4.1.0: `if (entityInformation.isNew(entity)) { entityManager.persist(entity); return entity; } else { return entityManager.merge(entity); }`
- **holds.** Spring Data JPA: A caller-made id with no version attribute defeats the default check; Persistable is the remedy
  - Shown by: Same page: "Option 1 is not an option for entities that use manually assigned identifiers and no version attribute as with those the identifier will always be non-null."
- **holds.** Spring Data JPA: Update: whole entity guarded by a version attribute; set + where through @Modifying @Query
  - What is true: As claimed. The guard exists only where a version attribute is declared.
  - Shown by: CrudRepository Javadoc: "when the entity uses optimistic locking and has a version attribute with a different value"; https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html: `@Query("update User u set u.firstname = ?1 where u.lastname = ?2") int setFixedFirstnameFor(...)`
- **holds.** Spring Data JPA: saveAll loops over save; a modifying query returns void, int or long
  - Shown by: SimpleJpaRepository.java at 4.1.0: `for (S entity : entities) { result.add(save(entity)); }`; JpaQueryExecution.java at 4.1.0: "Modifying queries can only use void, int/Integer, or long/Long as return type"
- **holds.** Jakarta Persistence 3.2: Create: void persist(Object entity); id by provider or database through GenerationType
  - Shown by: https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2: `void persist(Object entity);`; "the persistence provider should assign an RFC 4122 Universally Unique IDentifier"
- **holds.** Jakarta Persistence 3.2: Update: managed entity or merge, with a version check only if a version column exists; bulk update bypasses it
  - Shown by: Section 3.3.7.1: "In the absence of Version columns there is no additional version checking done by the persistence provider runtime during the merge operation."; section 4.11: "bypassing optimistic locking checks"
- **holds.** Jakarta Persistence 3.2: persist answers nothing, merge the managed instance, executeUpdate a count
  - Shown by: Same spec: "the managed instance that the state was merged to"; `int executeUpdate();` "the number of entities updated or deleted"
- **holds.** Hibernate ORM 7.1: Create: persist(Object), or StatelessSession insert(Object); id by application, Hibernate or database
  - Shown by: hibernate-orm 7.1 StatelessSession.java:101 `Object insert(Object entity);`; introduction/Entities.adoc: "assigned by the application, that is, by your Java code, or generated and assigned by Hibernate"; "this UUID is generated in Java code"
- **holds in part.** Hibernate ORM 7.1: Family summary: EF Core and Hibernate find the changed fields themselves
  - What is true: Hibernate finds that an entity changed, but by default its UPDATE writes every column: "By default, when you modify an entity, all columns but the identifier are being set during update." Writing only changed columns needs @DynamicUpdate. EF Core does write only the changed properties of a loaded entity.
  - Shown by: https://raw.githubusercontent.com/hibernate/hibernate-orm/7.1/documentation/src/main/asciidoc/userguide/chapters/pc/PersistenceContext.adoc:774; DynamicUpdate.java Javadoc: "only include columns which are actually being updated"; EF saving/index.md: "only updates those properties in the database"
- **holds in part.** Hibernate ORM 7.1: Update: no update() on a stateful session; stateless update takes the whole entity; HQL set + where as the escape hatch
  - What is true: The quotes are there. The entry leaves out that Hibernate can guard without a version column, in the save form: "Hibernate supports a form of optimistic locking that does not require a dedicated "version attribute"", comparing ALL or DIRTY columns in the WHERE.
  - Shown by: Interacting.adoc:272-273; StatelessSession.java:134; userguide/chapters/locking/Locking.adoc:189-213; OptimisticLockType.java
- **holds.** Hibernate ORM 7.1: insertMultiple, updateMultiple, upsertMultiple take a list, are incubating, return void, with no per-record condition parameter
  - What is true: As claimed for the parameters.
  - Shown by: StatelessSession.java:111, 144, 223, `@since 7.0`, `@Incubating`
- **holds.** EF Core: Create accepts the whole entity, key usually unset
  - Shown by: EntityFramework.Docs live, samples/core/Saving/Basics/Sample.cs: `var blog = new Blog { Url = "http://example.com" }; context.Blogs.Add(blog);`
- **holds in part.** EF Core: Id made by tool or database if not provided; the caller may hand its own
  - What is true: True, but the passage quoted goes on with a limit the entry drops: "Some database configurations, including SQL Server with Identity columns, do not support such inserts and will throw".
  - Shown by: modeling/generated-properties.md:56 and :88; change-tracking/explicit-tracking.md:306
- **holds.** EF Core: Update: tracked entity plus concurrency token, or Where(...).ExecuteUpdateAsync, one of two fundamental approaches
  - Shown by: saving/index.md: "two fundamental approaches for saving data"; saving/concurrency.md:49 `WHERE [PersonId] = @p1 AND [Version] = @p2;`; saving/execute-insert-update-delete.md: `if (numUpdated == 0)`
- **holds.** EF Core: AddRange for many creates; SaveChanges batches one UPDATE per entity, each with its own token; ExecuteUpdate cannot be batched
  - Shown by: performance/efficient-updating.md: "EF Core still sends an UPDATE statement per employee"; execute-insert-update-delete.md: "Multiple invocations of these methods cannot be batched."; learn.microsoft.com DbSet.AddRange, efcore-10.0
- **holds.** EF Core: SaveChangesAsync and ExecuteUpdateAsync answer a count
  - Shown by: learn.microsoft.com, efcore-10.0: "number of state entries written to the database"; "The total number of rows updated in the database."
- **holds.** Rails Active Record 8.1.4.1: Create takes plain attributes; answers the object whether saved or not
  - Shown by: https://api.rubyonrails.org/classes/ActiveRecord/Persistence/ClassMethods.html (v8.1.4.1): "The resulting object is returned whether the object was saved successfully to the database or not."
- **holds.** Rails Active Record 8.1.4.1: Id by the database by default, also for UUID in the PostgreSQL guide; the caller may hand its own
  - What is true: As claimed. The explicit-id example is for a composite key.
  - Shown by: guides active_record_basics: "the `id` is assigned as this record is committed to the database"; active_record_postgresql: "gen_random_uuid() (from pgcrypto) is assumed if no :default option"; composite keys guide: `Order.create!(id: [1, 2], status: "pending")`
- **holds in part.** Rails Active Record 8.1.4.1: Update: changed fields on a loaded record, guarded by lock_version; or where + update_all, which bypasses callbacks
  - What is true: True, but the guard is optional: "Active Record supports optimistic locking if the lock_version field is present." Without that column there is no check.
  - Shown by: https://api.rubyonrails.org/classes/ActiveRecord/Locking/Optimistic.html; Relation.html, update_all: "does not trigger Active Record callbacks or validations"
- **holds.** Rails Active Record 8.1.4.1: Person.update(keys, values) runs one UPDATE per record; update_all returns a count
  - Shown by: ClassMethods.html: "will run an UPDATE query for each record"; Relation.html: "Returns the number of rows affected."
- **holds.** Django 6.1: Create takes fields or an instance, stated as equivalent
  - Shown by: https://docs.djangoproject.com/en/6.1/ref/models/querysets/: `Person.objects.create(...)` and `p.save(force_insert=True)` "are equivalent."
- **holds.** Django 6.1: Id by the database by default, by the application for UUID; save() with an existing key overwrites the row
  - Shown by: ref/models/instances/: "that value is calculated by your database, not by Django"; `b4.save()  # Overrides the previous blog with ID=3!`; ref/models/fields/: "The database will not generate the UUID for you"
- **holds.** Django 6.1: Update: whole instance save writes all fields unless update_fields is given; filter(...).update(...) is a documented first choice
  - What is true: As claimed. The queries topic page and the instances page mention no optimistic lock.
  - Shown by: ref/models/instances/: "A value of None will perform an update on all fields."; ref/models/querysets/: "the most efficient approach is to call update()" and "also prevents a race condition"
- **holds.** Django 6.1: bulk_update filters by primary key only, one field list for all; update() returns rows matched
  - Shown by: django stable/6.1.x db/models/query.py, bulk_update: `queryset.filter(pk__in=pks).update(**update_kwargs)`; querysets page: "the number of rows matched"
- **holds in part.** Family summary: None of the pages read offers a different condition per row in one call
  - What is true: No method takes a condition as a parameter per row. But each entity's own version is such a condition: one EF Core SaveChanges sends one UPDATE per entity, each with its own token in WHERE.
  - Shown by: EF saving/concurrency.md:49 and performance/efficient-updating.md: "automatically batching together all updates in a single roundtrip"

#### The map's claims

- **holds in part.** Answer: the community has two settled answers; the DDD books' is that the repository takes the whole object, to add it and to save it
  - What is true: The whole object is taken in every DDD source opened. But in the collection style there is no save at all: the object is loaded and changed. The two answers also sit inside one tool: EF Core calls them "two fundamental approaches".
  - Shown by: IDDD_Samples IdentityApplicationService.java:133-138; Evans p.17; EF saving/index.md
- **holds.** Answer: Vernon's sample gets the id first with nextIdentity(), builds the Product, then calls save(product)
  - What is true: As claimed.
  - Shown by: IDDD_Samples 9b27b117, ProductApplicationService.java, newProductWith
- **holds in part.** Answer: both sides allow the application to make the id before the write; UUIDs are commonly made in application code; a caller may usually hand in its own
  - What is true: True for Vernon, Hibernate, EF Core and Django. Exceptions in these families: eShop's Order id has a protected setter, Rails' PostgreSQL guide lets the database make the UUID, and EF on a SQL Server identity column throws on an explicit id.
  - Shown by: Entity.cs `protected set`; Rails active_record_postgresql guide, gen_random_uuid(); EF explicit-tracking.md:306
- **holds in part.** Answer: for the insert there is no single winner; a whole model with its id and a new-record value without one are both normal
  - What is true: In my families a third form is the usual one: the entity class itself with its id unset (EF Core, Spring Data, eShop, Django). None of them has a separate new-record type.
  - Shown by: EF Sample.cs `new Blog { Url = ... }`; eShop CreateOrderCommandHandler.cs `new Order(...)`; Spring: "If the identifier property is null, then the entity is assumed to be new."
- **refuted.** Answer: saving the whole object is safe in the ORMs because they compare the object with what was loaded, or they check a version column
  - What is true: Neither is on by default everywhere. Hibernate's comparison only detects that something changed; then "all columns but the identifier are being set during update", so an old value can be written back. Django's save() writes all fields and shows no check. JPA: "In the absence of Version columns there is no additional version checking". Rails checks only "if the lock_version field is present". eShop's Update marks the whole Order Modified, with no token configured. Even EF's snapshot comparison protects only fields the caller did not touch. Safety comes from a declared version or token.
  - Shown by: Hibernate 7.1 PersistenceContext.adoc:774; Django 6.1 ref/models/instances/; Jakarta Persistence 3.2 section 3.3.7.1; Rails Locking/Optimistic; eShop OrderRepository.cs
- **holds.** Answer: plain save-the-object without either lets one writer silently put back an old value
  - What is true: As claimed. It is also what Hibernate without a version column and Django do by default, by their documented SQL. Not run.
  - Shown by: Hibernate PersistenceContext.adoc:774; Django querysets page: update() "prevents a race condition wherein something might change in your database in the short period of time between loading the object and calling save()"
- **holds in part.** Answer: 'only if the row is still in this status' is nowhere an argument of a save method; it is one more term of the filter; a miss shows as 0, null, an empty list or an error
  - What is true: No save method read takes it as an argument. But it is not only a filter term: a status can be declared as the guard of a save. EF makes any property a concurrency token (its example uses FirstName and LastName), and Hibernate's DIRTY or ALL locking puts old column values in the WHERE.
  - Shown by: EF saving/concurrency.md:19 and :155; Hibernate 7.1 OptimisticLockType.java and Locking.adoc:189-213
- **holds in part.** Answer: a list of updates where each has its own values and its own condition is rare: MikroORM does it internally
  - What is true: As a public argument it is rare, but MikroORM is not the only case. EF Core's SaveChanges sends one UPDATE per tracked entity, each with its own token. SQLAlchemy, not in the research, does it publicly: `update(User).where(User.name == bindparam("u_name"))` run with a list of parameter sets.
  - Shown by: EF performance/efficient-updating.md and saving/concurrency.md:49; https://docs.sqlalchemy.org/en/20/orm/queryguide/dml.html, "Disabling Bulk ORM Update by Primary Key for an UPDATE statement with multiple parameter sets"
- **holds.** Answer: the evidence backs drafts and sets on the update side, because the chat row has two independent fields written by different flows and no version column
  - What is true: As claimed. Title is written by rename and by titling, context by a finished reply. The titling flow already guards its write: `title: Option.none()` in the where.
  - Shown by: application/core/chat/controllers/user-chat-controller.ts:113-115; application/core/chat/use-cases/title-chat.use-case.ts:61-63; reply-to-message.use-case.ts:131-136; kernel/data/chat/chat.table.ts
- **holds in part.** Answer: on the insert side it backs either form, a choice about where the id is made, not about safety
  - What is true: True where insert and update are separate methods. Where one save serves both, an id made early is a safety question: Django overwrites an existing row.
  - Shown by: Django ref/models/instances/: `b4.save()  # Overrides the previous blog with ID=3!`; Spring, "Option 1 is not an option ..."
- **holds.** Table, Vernon, Create accepts
  - What is true: As claimed.
  - Shown by: ProductRepository.java, TenantRepository.java
- **holds.** Table, Vernon, Id made by
  - What is true: As claimed.
  - Shown by: LevelDBProductRepository.java:63-66
- **holds in part.** Table, Vernon, Update accepts: whole entity, save again; the Hibernate style adds a version column
  - What is true: The Hibernate style does not add a version to a second save: it has no save and nothing is called after the change. The style that calls save again (LevelDB) shows a lock and no version check.
  - Shown by: IdentityApplicationService.java:133-138; Tenant.hbm.xml; LevelDBProductRepository.java, save
- **holds.** Table, Vernon, Many at once and Answers
  - What is true: As claimed, for the persistence-oriented samples only.
  - Shown by: ProductRepository.java; LevelDBProductRepository.java, saveAll
- **holds.** Table, Microsoft eShop, all five cells
  - What is true: As claimed. Update for Buyer returns the Buyer; only Order's is void.
  - Shown by: IOrderRepository.cs; OrderEntityTypeConfiguration.cs `.UseHiLo("orderseq")`; Order.cs, SetCancelledStatus; IBuyerRepository.cs
- **holds.** Table, Spring Data JPA, Create accepts and Id made by
  - What is true: As claimed.
  - Shown by: https://docs.spring.io/spring-data/jpa/reference/jpa/entity-persistence.html
- **holds in part.** Table, Spring Data JPA, Update accepts: whole entity guarded by a version attribute; set + where through @Modifying @Query (dagger)
  - What is true: The dagger part holds. The guard is there only if the entity declares a version attribute.
  - Shown by: CrudRepository Javadoc: "when the entity uses optimistic locking and has a version attribute"; query-methods.html, setFixedFirstnameFor
- **holds.** Table, Spring Data JPA, Many at once and Answers: the saved entity; a modifying query a count (dagger)
  - What is true: A modifying query may also be declared void.
  - Shown by: JpaQueryExecution.java at 4.1.0: "Modifying queries can only use void, int/Integer, or long/Long as return type"
- **holds.** Table, Jakarta Persistence / Hibernate, Create accepts and Id made by
  - What is true: As claimed.
  - Shown by: Jakarta Persistence 3.2 `void persist(Object entity);`; StatelessSession.java:101; Entities.adoc
- **holds in part.** Table, Jakarta Persistence / Hibernate, Update accepts
  - What is true: The quotes are right. Left out: merge and the stateless update do take a whole entity, and the default UPDATE writes all columns.
  - Shown by: Interacting.adoc:272; `<T> T merge(T entity);`; StatelessSession.java:134; PersistenceContext.adoc:774
- **holds.** Table, Jakarta Persistence / Hibernate, Many at once
  - What is true: As claimed; both are marked @Incubating.
  - Shown by: StatelessSession.java:111, 144
- **holds.** Table, Jakarta Persistence / Hibernate, Answers: persist nothing; bulk UPDATE a count (dagger)
  - What is true: As claimed. Hibernate's stateless insert answers the id.
  - Shown by: Jakarta Persistence 3.2, `int executeUpdate();` "the number of entities updated or deleted"; StatelessSession.java:101
- **holds.** Table, EF Core, Create accepts, Id made by, Update accepts
  - What is true: As claimed. The token clause appears only where a concurrency token is configured.
  - Shown by: EF Sample.cs; generated-properties.md:56; concurrency.md:45-49; execute-insert-update-delete.md
- **holds in part.** Table, EF Core, Many at once: AddRange (dagger); ExecuteUpdate cannot be batched
  - What is true: Both statements hold. The cell leaves out the ordinary form: many tracked entities saved by one SaveChanges, one UPDATE each, batched in one round trip.
  - Shown by: learn.microsoft.com DbSet.AddRange, efcore-10.0; performance/efficient-updating.md
- **holds.** Table, EF Core, Answers
  - What is true: As claimed.
  - Shown by: execute-insert-update-delete.md: `if (numUpdated == 0)`
- **holds.** Table, Rails, Create accepts: plain fields (dagger); Id: database by default (dagger)
  - What is true: As claimed.
  - Shown by: ClassMethods.html, create; active_record_basics guide
- **holds.** Table, Rails, Update accepts and Many at once
  - What is true: As claimed. lock_version guards only where the column exists.
  - Shown by: Locking/Optimistic.html; ClassMethods.html: "will run an UPDATE query for each record"
- **holds in part.** Table, Rails, Answers: object (dagger); update_all a count
  - What is true: create answers the object. The instance's update answers true or false.
  - Shown by: ClassMethods.html, create; Persistence.html, update: "the saving will fail and false will be returned"
- **holds.** Table, Django, Create accepts: fields or an instance (dagger); Id made by
  - What is true: As claimed.
  - Shown by: Django 6.1 querysets, instances and fields pages
- **holds.** Table, Django, Update accepts: the instance's save() (dagger), or filter().update()
  - What is true: As claimed. save() writes all fields by default, which the cell does not say.
  - Shown by: ref/models/instances/: "A value of None will perform an update on all fields."
- **holds.** Table, Django, Many at once and Answers
  - What is true: As claimed.
  - Shown by: query.py, bulk_update; querysets page: "the number of rows matched"
- **holds.** Whole models, who does it: Vernon, eShop, Fowler; Spring Data, JPA, Hibernate and EF Core take an entity on create
  - What is true: As claimed.
  - Shown by: ProductApplicationService.java; IOrderRepository.cs; DDD_Aggregate.html; the entries above
- **holds in part.** Whole models: none of these shows update(model, where); they show save(model) and keep the condition in the object's version or in its method
  - What is true: No update(model, where) was found. But some keep no condition at the row at all (eShop, Django), and Vernon's Hibernate style has no save(model). The jOOQ half is not my family and was not judged.
  - Shown by: eShop OrderRepository.cs, Update; IdentityApplicationService.java:133-138
- **refuted.** Whole models, change tracking: the ORM remembers the loaded values and writes only what changed (EF Core, Hibernate, MikroORM)
  - What is true: False for Hibernate by default: "By default, when you modify an entity, all columns but the identifier are being set during update." Only @DynamicUpdate narrows it. True for EF Core on a loaded entity. MikroORM not judged. Change tracking alone is then no protection against a rival's column in Hibernate.
  - Shown by: https://raw.githubusercontent.com/hibernate/hibernate-orm/7.1/documentation/src/main/asciidoc/userguide/chapters/pc/PersistenceContext.adoc:774; DynamicUpdate.java
- **holds.** Whole models, a version column: EF Core, Rails, Vernon's Hibernate mapping
  - What is true: As claimed, each optional. Hibernate also has versionless locking on ALL or DIRTY columns. MikroORM not judged.
  - Shown by: concurrency.md:49; Locking/Optimistic.html; Tenant.hbm.xml; Locking.adoc:189-213
- **holds.** Whole models, cost: with a caller-made id, one save cannot tell new from old; separate insert and update methods avoid this
  - What is true: As claimed, with the quote's limit: no version attribute. Spring Data JDBC gives the same reason for a separate insert: "This is useful if the client provides an id for new aggregate roots."
  - Shown by: Spring entity-persistence.html; spring-data-relational 4.1.0 JdbcAggregateOperations.java:69-104
- **holds in part.** Whole models, cost: a version check refuses any overlap, even when two writers touch different fields
  - What is true: True of one version for the whole row. Not true of finer guards: Hibernate's DIRTY locking compares only the changed columns, and an EF application-managed token "can provide fine-grained control on exactly which column changes cause the token to be regenerated".
  - Shown by: Hibernate Locking.adoc:212-213; EF saving/concurrency.md:93; Vernon PDF p.82
- **holds.** Whole models, cost: bulk statements step around the guard
  - What is true: As claimed; EF says the same of ExecuteUpdate.
  - Shown by: Jakarta Persistence 3.2 section 4.11; EF execute-insert-update-delete.md: "they cannot automatically apply concurrency control"
- **holds.** In this codebase, insert: the id comes from the clock and random bytes through a constructor default, so a factory must become an Effect or be handed id and time, which is Vernon's form
  - What is true: The library lines are as said. Vernon's constructor is handed the id; the sample shows no time argument.
  - Shown by: repos/effect/packages/effect/src/schema/Model.ts:919-932 (`Effect.clockWith`, `Uuid.v7Monotonic`); ProductApplicationService.java
- **holds.** In this codebase, insert, relations: UserMessage.run is required on the select model
  - What is true: As claimed. For a Chat the same field is an option with a default of none, so a new Chat can be whole.
  - Shown by: application/core/chat/domain/message/message.model.ts:41 `run: Run.pipe(Model.FieldOnly(['select']))`; chat.model.ts, field run
- **holds.** In this codebase, update of a Run: it is what the code does today, under the status it was read in
  - What is true: As claimed.
  - Shown by: application/core/chat/use-cases/reply-to-message.use-case.ts:79-81; run.repository.ts, update
- **holds.** In this codebase, update of a chat: a whole write is unsafe as the table stands
  - What is true: As claimed by reading; not run. The rule's Applicability allows a whole write "under a guard on the field each rival write moves".
  - Shown by: kernel/data/chat/chat.table.ts (no version column); .claude/rules/data/repositories.md:87-93
- **holds.** Drafts and sets, who does it: EF Core recommends the set form if you already know the entities and the change; Django says update() also prevents a race condition
  - What is true: As claimed. The tools of the other families in this bullet were not judged.
  - Shown by: EF saving/index.md, Summary; Django 6.1 querysets page, update
- **holds.** Drafts and sets, cost: the write does not run the entity's own checks
  - What is true: Rails and Django say it of their set forms.
  - Shown by: Rails Relation.html: "does not trigger Active Record callbacks or validations"; Django querysets page: update() "does an update at the SQL level"
- **holds.** Drafts and sets, cost: a missed condition is quiet unless the code looks; EF Core checks numUpdated == 0 by hand; the project turns a miss into a defect
  - What is true: As claimed. Prisma's part was not judged.
  - Shown by: EF execute-insert-update-delete.md; application/core/chat/infra/data/chat.repository.ts:98-101
- **refuted.** The draft itself: none of the sources shows a domain factory that answers a draft as a named domain object
  - What is true: The cited eShop file has one: `public static Order NewDraft()` with `_isDraft = true`, used by CreateOrderDraftCommandHandler to compute a total. It means something else than here: an Order that is not stored, with "Currently we don't check anywhere the draft status of an Order". So the word is taken in a source the map cites, but it is no precedent for a value handed to an insert.
  - Shown by: eShop f75cb1d7, src/Ordering.Domain/AggregatesModel/OrderAggregate/Order.cs:22-44; src/Ordering.API/Application/Commands/CreateOrderDraftCommandHandler.cs
- **not judged.** The list form: two forms are left, one hand-written statement over a values list, or one update per record in the caller's transaction
  - What is true: It rests on Drizzle and MikroORM, not my families. In mine, Django builds one statement with CASE per key, and EF, Rails and SQLAlchemy send one UPDATE per record.
  - Shown by: Django query.py, bulk_update; EF efficient-updating.md; Rails ClassMethods.html
- **holds.** Effect's contract: insert and update signatures, update by id only, a miss is a defect
  - What is true: As claimed; read in passing.
  - Shown by: repos/effect/packages/effect/src/sql/SqlModel.ts:46-62, 145-163
- **refuted.** Effect's contract, the project: the id and time columns have no database default, so the application must make them
  - What is true: The id column has a database default: `.default(sql`uuidv7()`)`. Only the two time columns have none. So a chat, message or run row could be inserted without an id; the application makes it by choice.
  - Shown by: packages/db/db-column.ts:12-19; kernel/data/migrations/20261222142056_init/migration.sql:6 `"id" uuid PRIMARY KEY DEFAULT uuidv7()`
- **holds.** Effect's contract, the project: it does not use makeRepository; the repositories take fields without id or times; ChatSet is partial, the Run update is whole plus a guard
  - What is true: As claimed. `git grep makeRepository -- application kernel packages apps` finds nothing.
  - Shown by: chat.repository.ts:18-26; run.repository.ts, RunUpdateWhere and update; run.model.ts:128-136; message.model.ts:68-73; schema-row-codec.ts, makeInsert and makeUpdate
- **holds.** Recommendation: update(set, where) is the second form in the big ORMs
  - What is true: As claimed. EF and Django recommend it outright for a known row and change.
  - Shown by: EF saving/index.md; Django querysets page
- **holds in part.** Recommendation: it is the only form read here in which the caller states 'only if still in this status' in the write itself
  - What is true: True as an argument of the call. But a save can carry the same condition by declaration: an EF concurrency token on the status, or Hibernate's DIRTY locking.
  - Shown by: EF concurrency.md:19, 155; Hibernate OptimisticLockType.java
- **holds in part.** Recommendation: whole-model update is respectable, but the tools that do it add change tracking or a version column
  - What is true: Not all do. Django's save() and eShop's Update add neither by default, and Hibernate's change tracking still writes every column.
  - Shown by: Django ref/models/instances/; eShop OrderRepository.cs; Hibernate PersistenceContext.adoc:774
- **holds in part.** Recommendation: for chats, whole-model update would need a version column, and a rename during a long reply would make one write fail
  - What is true: A version is one way, not the only one. Hibernate's versionless locking compares old column values in the WHERE, and the project's rule asks only for a guard on the field each rival moves. With any whole-row guard one of the two writes would still fail.
  - Shown by: Hibernate Locking.adoc:189-213; .claude/rules/data/repositories.md:91-93
- **holds.** Recommendation, insert table: whole model with the id made first (Vernon) lets the record be linked, logged or retried by id before the write
  - What is true: Protean's page argues exactly this; Vernon's public text shows the form but its argued section was not read.
  - Shown by: Protean, Creating Identities Early: "A retry cannot be spotted by identity"; Vernon PDF p.78
- **refuted.** Recommendation, left open: whether draft deserves a name of its own; no source uses it as a domain object
  - What is true: eShop uses it as one, for an unsaved Order: `Order.NewDraft()`.
  - Shown by: eShop f75cb1d7, Order.cs:37-44
- **holds.** Unverified: Evans, Vernon's book and paper, Fowler's Repository page and Protean were not reopened
  - What is true: I opened them now; the quotes in those entries are there word for word.
  - Shown by: The five URLs named in the DDD verdicts

#### Left out of the research

- SQLAlchemy 2.0, a widely used Python ORM, is absent. It has a public list update with per-record values: `session.execute(update(User), [{"id": 1, "fullname": ...}, ...])`, where Update.where() may add shared criteria since 2.0.11. Run on the Connection, `update(User).where(User.name == bindparam("u_name"))` with a list of parameter sets gives each record its own condition value. This bears directly on the list question. Source: https://docs.sqlalchemy.org/en/20/orm/queryguide/dml.html. Its version_id_col writes `WHERE user.id = :user_id AND user.version_id = :user_version_id` and raises StaleDataError: https://docs.sqlalchemy.org/en/20/orm/versioning.html
- Spring Data JDBC, the Spring module built around aggregates, has separate methods next to save: `<T> T insert(T instance)` ("useful if the client provides an id for new aggregate roots"), `<T> T update(T instance)`, `insertAll`, `updateAll`. This is the closest named precedent for a whole model with a caller-made id. Source: https://raw.githubusercontent.com/spring-projects/spring-data-relational/4.1.0/spring-data-jdbc/src/main/java/org/springframework/data/jdbc/core/JdbcAggregateOperations.java lines 46-116
- Jakarta Data 1.0, the Java repository standard: CrudRepository has `<S extends T> S insert(S entity)`, raising EntityExistsException on a known id, `insertAll(List<S>)`, and an update that needs a matching row. Whole entity in, stored entity out, insert and update apart. Source: https://raw.githubusercontent.com/jakartaee/data/1.0.1/api/src/main/java/jakarta/data/repository/CrudRepository.java
- Hibernate's own pages on the default all-column UPDATE, @DynamicUpdate and versionless locking (OptimisticLockType ALL and DIRTY) are left out, and they change the map's safety argument. Sources: https://raw.githubusercontent.com/hibernate/hibernate-orm/7.1/documentation/src/main/asciidoc/userguide/chapters/pc/PersistenceContext.adoc line 774; .../userguide/chapters/locking/Locking.adoc lines 189-213
- Percival and Gregory, Architecture Patterns with Python (free online), a widely read text on the repository pattern: its abstract repository has only add(batch) and get(reference), whole object in, and its aggregate chapter guards races with a version number. Sources: https://raw.githubusercontent.com/cosmicpython/book/master/chapter_02_repository.asciidoc lines 531-538; .../chapter_07_aggregate.asciidoc lines 592-660
- Still unread and worth naming as a gap: Vernon's chapter 12 on the two repository styles and pages 184-186 on when the id is made, and Evans's 2003 book. I did not try to open them either.

### Reader: typescript-and-typed

#### The sweeps' entries

- **holds in part.** repos/effect/packages/effect/src/sql/SqlModel.ts: Create accepts the insert variant S["insert"]["Type"]; it is neither the select-variant entity nor loose fields
  - What is true: The signature is right. The refusal of a stored entity is not general: it comes from the brand Override on library-filled times. A model whose id is GeneratedByApp and whose time is a plain schema takes the whole entity on insert and update. The entry's own experiment says so too.
  - Shown by: SqlModel.ts:46-52 `insert: S["insert"]["Type"]`. I recompiled the first report's t.ts (tsc 7.0.2, effect 4.2.1): t.ts(24,22) "Type 'Utc' is not assignable to type 'Utc & Brand<"Override">'"; the appRepo.insert(app) and appRepo.update(app) lines gave no error
- **holds.** repos/effect/packages/effect/src/sql/SqlModel.ts; ai-docs/src/40_sql/10_basics.ts: Id made by: before the call by Model.insert.makeEffect, or by the database; never inside the repository; the caller may hand its own
  - Shown by: repos/effect/ai-docs/src/40_sql/10_basics.ts:113-124 "`Group.insert.makeEffect` fills in the generated id and timestamps using the Effect clock". I reran r.ts: it printed `my-own-id`. repos/effect/packages/sql/mysql2/test/Model.integration.test.ts:7-13 `id: Schema.Int.pipe(Model.FieldExcept(["insert"]))`
- **holds.** repos/effect/packages/effect/src/sql/SqlModel.ts:130-185: Update accepts the whole update variant, matched by id only plus the soft-delete filter, with no other condition
  - Shown by: SqlModel.ts `where ${withSoftDeleteFilter(sql`${sql(idColumn)} = ${request[idColumn]}`)} returning *`. Recompiled: t.ts(26,53) "Property 'note' is missing" when note is left out
- **holds.** repos/effect/packages/effect/src/sql/SqlModel.ts:161-185, 249-282; Statement.ts:585-611: Many: none in makeRepository, resolvers for insert, insertVoid, findById, delete; updateValues is a fragment. Answers: stored model, void forms nothing; a missed update is a defect and a missed updateVoid is silent
  - Shown by: SqlModel.ts `Effect.catchTag("NoSuchElementError", Effect.die)` in insert and update; updateVoid has only withSpan. makeResolvers lists insert, insertVoid, findById, delete. Statement.ts "Update multiple rows ... Not supported in sqlite"
- **holds.** repos/effect/packages/effect/src/schema/Model.ts, VariantSchema.ts: One declaration yields six variants; GeneratedByDb is only in select and json; GeneratedByApp has no default; UuidV7Insert has a default on insert; times are Overrideable
  - Shown by: Model.ts:38-39 `variants: ["select", "insert", "update", "json", "jsonCreate", "jsonUpdate"]`; :210-211 "omitted from `insert`, `update`, `jsonCreate`, and `jsonUpdate`"; :937-946 `insert: UuidV7WithGenerate(schema)`; VariantSchema.ts Overrideable `readonly "Type": S["Type"] & Brand<"Override">`; migration/annotations/effect__sql__Model.yaml:27 "Renamed and now read-only"
- **holds.** repos/effect/packages/effect/src/schema/Model.ts: Update variant is a full schema of the updatable fields; no variant states a condition on the current row
  - Shown by: Model.ts:152-168 FieldExcept "every variant except the supplied keys", FieldOnly "only to the supplied variants"; 10_basics.ts `slug: Schema.NonEmptyString.pipe(Model.FieldExcept(["update", "jsonUpdate"]))`
- **holds.** repos/drizzle/drizzle-orm/src/pg-core/query-builders/insert.ts; operations.ts; table.ts: Create accepts InferInsertModel values, one or an array; only NOT NULL columns without a default are required
  - Shown by: insert.ts:151-152 `values(value: PgInsertValue<TTable, OverrideT, TColumnList>)` and the `[]` overload; operations.ts:9-11 `T['_']['notNull'] extends true ? T['_']['hasDefault'] extends false ? TKey : never`
- **holds.** repos/drizzle/drizzle-orm/src/column-builder.ts:315-364: Id made by the database default, $defaultFn at write time, or the caller; identity always needs overridingSystemValue()
  - Shown by: column-builder.ts "The function will be called when the row is inserted, and the returned value will be used as the column value"; operations.ts `extends 'always' ? OverrideT extends true ? TKey : never`; insert.ts:143 `overridingSystemValue()`
- **holds.** repos/drizzle/drizzle-orm/src/pg-core/query-builders/update.ts; utils.ts: Update accepts set of optional keys, then an optional where; an empty set throws
  - Shown by: update.ts:70-82 `[Key in keyof TModel & string]?:`; :606 `.where(and(eq(cars.color, 'green'), eq(cars.brand, 'BMW')))`; `where(where: SQL | undefined)`; utils.ts `throw new Error('No values to set')`
- **holds.** repos/drizzle/drizzle-orm/src/pg-core/query-builders/update.ts:403: Answers the driver result, or rows with returning(); no per-record update on this builder
  - Shown by: update.ts `result: TReturning extends undefined ? PgQueryResultKind<TQueryResult, never> : TReturning[]`; the builder takes one `set`. An unmet condition showing as an empty array is read from the type, not run
- **holds.** repos/drizzle/drizzle-orm/src/postgres/driver-core.ts, session.ts, utils.ts; repos/drizzle/postgres/src/connection.ts: bulkInsert takes new-record rows; bulkUpdate takes rows plus `by`, matches by key equality, leaves the `by` columns out of SET, has no where, and answers a count
  - Shown by: utils.ts:262-265 `if (keyNames.includes(col.name)) return false`; connection.ts `where ${by.map((k) => `_t.${qIdent(k)} = _u.${pos(k)}`).join(' and ')}`; connection.ts comment "rowCount = rows actually updated — keys that match nothing simply don't count"; session.ts options Pick 'chunk' | 'atomic' | 'onProgress' | 'timeout' | 'signal'
- **holds.** https://www.prisma.io/docs/orm/v7/reference/prisma-client-reference and /prisma-client/type-safety: Create accepts XOR<UserCreateInput, UserUncheckedCreateInput>, fields with defaults optional
  - Shown by: Reference page: "XOR<UserCreateInput, UserUncheckedCreateInput>" and "Fields that are marked as optional or have default values in the datamodel are optional"; type-safety page: `type PostUncheckedCreateInput = { id?: number; ...`
- **holds.** https://www.prisma.io/docs/orm/v7/reference/prisma-schema-reference: Id made by the database or by Prisma (uuid()), or by the caller
  - Shown by: "Implemented by Prisma ORM and therefore not 'visible' in the underlying database schema"; transactions page: "If you pre-compute IDs (e.g., using UUIDs)"; `id?: number` in the Unchecked type
- **holds.** https://www.prisma.io/docs/orm/v7/reference/prisma-client-reference; .../queries/transactions: Update accepts where with one unique field plus any others, and data; updateMany with id and version, then a count check
  - Shown by: "you can specify any number of additional unique and non-unique fields"; `where: { id: user.id, version: user.version }`; transactions page `if (seats.count === 0) {`
- **holds.** same reference page: No update with per-record values; answers the record, P2025, or { count }
  - Shown by: updateManyAndReturn takes one `data` of `XOR<UserUpdateManyMutationInput, UserUncheckedUpdateManyInput>`; "if the record to update does not exist" beside P2025. The absence covers this page only
- **holds.** https://www.prisma.io/docs/orm/reference/orm-client: Create takes plain fields; id and defaults may be left out; an explicit id is accepted
  - Shown by: "you may leave out any field your contract gives a default or generates a value for on create, including the id. Passing an explicit id is accepted."
- **holds.** https://www.prisma.io/docs/orm/reference/orm-client: Update is where(...).updateFirst(changes); a filter is mandatory; a miss is null; no per-record bulk update found
  - Shown by: `updateFirst({ displayName: 'Bob Updated' })`; "The updated row, or null if none matched"; "do not compile when the query may have no filter"; "such as where({}), throws an error whose code is ORM.WHERE_MISSING". The absence covers this page only
- **holds.** https://raw.githubusercontent.com/typeorm/typeorm/1.1.4/packages/typeorm/src/repository/Repository.ts: Create accepts save(entity) as DeepPartial, or insert(QueryDeepPartialEntity or an array); a missing field is no compile error
  - Shown by: Repository.ts "If entity does not exist in the database then inserts, otherwise updates" with `save<T extends DeepPartial<Entity>>`; insert `QueryDeepPartialEntity<Entity> | QueryDeepPartialEntity<Entity>[]`; QueryPartialEntity.ts "Make all properties in T optional"
- **holds.** .../1.1.4/apps/website/docs/entity/1-entities.md: Id made by the column decorator, or the application with @PrimaryColumn
  - Shown by: "`@PrimaryGeneratedColumn()` creates a primary column which value will be automatically generated with an auto-increment value ... You don't have to manually assign its value before save". The page does not say who makes the uuid, which the sweep admits
- **holds.** Repository.ts; docs 6-repository-api.md; persistence/SubjectExecutor.ts, SubjectDatabaseEntityLoader.ts, SubjectChangedColumnsComputer.ts at 1.1.4: Update accepts save(entity) with no condition parameter, or update(criteria, partialEntity); whether save checks the version was left unverified
  - What is true: The open point can be closed. save does not check the version. It reads the row again, compares the passed entity with that fresh row, and updates by identifier alone. A stale entity therefore puts its old values back.
  - Shown by: SubjectExecutor.ts `.set(updateMap)` then `updateQueryBuilder.whereEntity(subject.identifier)`; SubjectChangedColumnsComputer.ts "Differentiate columns from the updated entity and entity stored in the database"; SubjectDatabaseEntityLoader.ts "load database entities for all given ids"; UpdateQueryBuilder.ts:683-690 only adds version `+ 1` to the SET
- **holds.** docs 6-repository-api.md; UpdateResult.ts: save([...]) carries per-record values and no condition; update answers UpdateResult.affected
  - Shown by: "It saves all given entities in a single transaction"; `await repository.save([category1, category2, category3])`; UpdateResult.ts "Number of affected rows/documents. Not all drivers support this"
- **holds.** https://raw.githubusercontent.com/mikro-orm/mikro-orm/v7.2.16/packages/core/src/EntityManager.ts: Create accepts em.create with RequiredEntityData, or insert(name, RequiredEntityData | Entity)
  - Shown by: EntityManager.ts `data?: NoInfer<RequiredEntityData<Entity> | Entity>` with `Promise<Primary<Entity>>`; "automatically marked for persistence"; typings.ts `type ProbablyOptionalProps<T> = | PrimaryProperty<T>`
- **holds.** v7.2.16 docs/docs/unit-of-work.md, entity-manager.md: Id made by the database or the application; the caller may hand it
  - Shown by: unit-of-work.md "primary key value provided, will be added to the identity map"; entity-manager.md:742 "you generate the primary key via property initializer, e.g. with `uuid.v4()`"
- **holds in part.** v7.2.16 EntityManager.ts, ChangeSetPersister.ts, transactions.md: Update accepts a changed managed entity, with a condition declared on the entity and not passed by the caller, or nativeUpdate(name, where, data)
  - What is true: The forms are right. The caller can also pass the version it expects: "await orm.em.lock(entity, LockMode.OPTIMISTIC, expectedVersion);".
  - Shown by: ChangeSetPersister.ts `cond[key] = changeSet.originalEntity![key]`; EntityManager.ts nativeUpdate returns `res.affectedRows`; transactions.md, the em.lock example before "Concurrency Checks"
- **holds.** v7.2.16 packages/core/src/unit-of-work/ChangeSetPersister.ts: A flush batches updates with per-record values; version or concurrency values go into the batch's conditions; fewer rows throws OptimisticLockError
  - Shown by: ChangeSetPersister.ts `nativeUpdateMany(meta.class, cond, payload, options)`, then `(meta.ownsVersionProperty() || meta.getOwnConcurrencyCheckKeys().length > 0) && res.affectedRows < changeSets.length` before `throw OptimisticLockError.lockFailed`
- **holds.** https://raw.githubusercontent.com/kysely-org/kysely/v0.29.10/site/docs/getting-started/snippets.ts; src/util/column-type.ts: Create accepts Insertable<PersonTable>: createPerson(person: NewPerson)
  - Shown by: snippets.ts `export type NewPerson = Insertable<PersonTable>` and `createPerson(person: NewPerson)`
- **holds.** v0.29.10 src/util/column-type.ts: Id made by the database when Generated, still accepted from the caller; GeneratedAlways forbids it
  - Shown by: `export type Generated<S> = ColumnType<S, S | undefined, S>`; `export type GeneratedAlways<S> = ColumnType<S, never, never>`
- **holds.** v0.29.10 snippets.ts; update-query-builder.ts; update-result.ts: Update accepts set(PersonUpdate) plus where; the answer is numUpdatedRows, or rows with returning; no per-record bulk update found
  - Shown by: snippets.ts:198-199 `updatePerson(id: number, updateWith: PersonUpdate)` with `.set(updateWith).where('id', '=', id).execute()`; update-result.ts `readonly numUpdatedRows: bigint`. The absence covers the files read
- **holds.** https://diesel.rs/guides/getting-started; /all-about-inserts/: Create accepts a hand-written NewPost with no id; column tuples are accepted; None means default
  - Shown by: "We'll want a struct to use for inserting a new record"; "If one of the fields is None, the default value will be inserted for that field"
- **holds.** https://diesel.rs/guides/all-about-inserts/: Id made by the database in the examples; the caller may hand it
  - Shown by: `(id.eq(1), name.eq("Sean"))`; "With Diesel, you typically won't set those values in Rust" (said of times)
- **holds.** https://diesel.rs/guides/all-about-updates/; https://docs.rs/diesel/2.4.1/diesel/fn.update.html: Update accepts update(target).set(changes) with a filter, a partial struct or the whole entity; the batch form forbids filter
  - Shown by: "The SQL will set every field present on the Post struct except for the primary key"; fn.update "You cannot call filter, since a special WHERE clause will be auto-generated instead"; CHANGELOG.md:67-72 "[2.4.0] 2026-11-13 ... Add support for Batch-Update"
- **holds.** https://docs.rs/diesel/2.4.1/diesel/query_dsl/trait.RunQueryDsl.html: Answers a count by execute or rows by get_result; zero rows from get_result is an error
  - Shown by: "Executes the given command, returning the number of rows affected"; "Err(NotFound) will be returned if the query affected 0 rows"; the quoted wording "is considered an error condition by default" is in the all-about-updates guide
- **holds.** https://www.sea-ql.org/SeaORM/docs/basic-crud/insert/; docs.rs sea-orm 2.0.4 ActiveValue: Create accepts one ActiveModel with Set, Unchanged and NotSet; the database makes the id when NotSet
  - Shown by: ActiveValue page: "A Value that's explicitly set by the application and sent to the database" and "we use `NotSet` to let the database automatically generate an `id`"
- **holds.** https://www.sea-ql.org/SeaORM/docs/basic-crud/update/; docs.rs sea-orm 2.0.4 EntityTrait: Update writes only Set attributes; one record can also carry a filter; update_many gives one SET
  - Shown by: "The generated query will only include the Set attributes"; EntityTrait `fruit::Entity::update(orange.clone()).validate()?.filter(fruit::Column::Name.contains("orange")).exec(&db)`
- **holds.** docs.rs sea-orm 2.0.4 ActiveModelTrait, UpdateResult: insert answers the stored Model; update_many answers rows_affected; a miss is RecordNotUpdated
  - Shown by: "get back a fresh Model. Its value is retrieved from database"; `rows_affected: u64`; ActiveModelTrait "Returns DbErr::RecordNotUpdated if no row matches"
- **holds.** https://ecto.hexdocs.pm/Ecto.Repo.html: Create accepts a struct or changeset; no separate new-record type
  - Shown by: `insert(struct_or_changeset :: Ecto.Schema.t() | Ecto.Changeset.t(), opts :: Keyword.t())`; "the struct is converted into a changeset with all non-nil fields as part of the changeset"
- **holds.** ecto v3.15.0 lib/ecto/repo/schema.ex; ecto_sql v3.15.0 lib/ecto/adapters/sql.ex: Id: set by the user first, then autogenerated by the adapter, then in storage
  - Shown by: schema.ex autogenerate_id comments "# Set by user", "# Autogenerated now", "# Autogenerated in storage"; sql.ex `def autogenerate(:binary_id), do: Ecto.UUID.bingenerate()`
- **holds.** https://ecto.hexdocs.pm/Ecto.Repo.html; ecto v3.15.0 changeset.ex: Update accepts only a changeset; the public per-record condition is optimistic_lock; other conditions go through update_all; filters is private
  - Shown by: "A changeset is required as it is the only mechanism for tracking dirty changes"; changeset.ex "The following fields are private and must not be accessed directly", listing `filters`
- **holds.** https://ecto.hexdocs.pm/Ecto.Repo.html: insert_all leaves timestamps to the caller; a gone row raises StaleEntryError
  - Shown by: "any other primary key type or autogenerated value, like Ecto.UUID and timestamps, won't be autogenerated when using insert_all/3"; "If the struct cannot be found, Ecto.StaleEntryError will be raised"
- **holds.** https://docs.sqlc.dev/en/v1.31.1/howto/insert.html: Create accepts a generated CreateAuthorParams with no id; the database makes the id in the examples
  - Shown by: `type CreateAuthorParams struct { Name string Bio sql.NullString }`; `id BIGSERIAL PRIMARY KEY`
- **holds.** https://docs.sqlc.dev/en/v1.31.1/howto/update.html: Update accepts a Params struct mixing the set and the filter values
  - Shown by: `type UpdateAuthorParams struct { ID int32 Bio string }`; `UpdateAuthor(ctx context.Context, arg UpdateAuthorParams) error`
- **holds.** https://docs.sqlc.dev/en/v1.31.1/reference/query-annotations.html: :batchexec runs one query for many parameter sets, so each record can carry its own values and condition; :execrows answers a count
  - Shown by: `DeleteBook(ctx context.Context, bookID []int32) *DeleteBookBatchResults`; "will return the number of affected rows". The guarded batch update is an inference, as the entry says; the page's only :batchexec example is a delete
- **holds.** https://www.jooq.org/doc/latest/manual/sql-execution/crud-with-updatablerecords/simple-crud/crud-insert/ and crud-store/: Create accepts the generated record with some fields set; the database's id is read back
  - Shown by: `BookRecord book = create.newRecord(BOOK);`; crud-store "jOOQ sets only modified values in INSERT statements or UPDATE statements" and "attempts to load any generated keys from the database back into the record"
- **holds.** https://www.jooq.org/javadoc/latest/org.jooq/org/jooq/DSLContext.html: Update accepts the record by primary key, set plus where, or executeUpdate(record, condition), which writes touched or modified values
  - Shown by: `executeUpdate(TableRecord<?> record, Condition condition)`; "UPDATE [table] SET [touched or modified values in record] WHERE [condition]"
- **holds in part.** DSLContext.html; UpdatableRecord.html: batchUpdate takes no condition per record
  - What is true: The signature takes none. But the batch runs "according to UpdatableRecord.update() semantics", and the record's own UPDATE is documented with "AND [version/timestamp fields = version/timestamp values]". So a version check per record is likely when optimistic locking is on. No page I opened states it for batches.
  - Shown by: DSLContext.html "a set of UPDATE queries in batch mode (with bind values) according to UpdatableRecord.update() semantics"; UpdatableRecord.html the store() SQL template
- **holds.** DSLContext.html; UpdatableRecord.html: store, insert and update answer 1 or 0; executeUpdate answers the number of updated records
  - Shown by: "1 if the record was stored to the database. 0 if storing was not necessary"; "The number of updated records"
- **not opened.** the entry cites no page for this answer: A batch answers an int[], one entry per record
  - What is true: The Batch interface's own page is not among the cited pages and I did not open it.
  - Shown by: none
- **holds.** https://www.jetbrains.com/help/exposed/dsl-crud-operations.html; dao-crud-operations.html: Create accepts a block of column values, or Entity.new { }
  - Shown by: `it[sequelId] = MOVIE_SEQUEL_ID`; DAO page "schedules the entity for insert in the transaction's cache"
- **holds.** https://www.jetbrains.com/help/exposed/dao-table-types.html; dao-crud-operations.html: Id depends on the table class; UuidTable makes it on the client; the caller may hand it
  - Shown by: "automatically generates a random Kotlin Uuid instance on the client side before an insert, as long as a value is not manually assigned"; `StarWarsFilmEntity.new(id = 2)`
- **holds.** dsl-crud-operations.html; Exposed 1.6.1 API BatchUpdateStatement: Update accepts a condition and a block; BatchUpdateStatement is keyed by id with no condition; answers the number of updated rows
  - Shown by: `StarWarsFilmsTable.update({ StarWarsFilmsTable.name like`; "By default, it returns the number of updated rows"; API page `addBatch(id: EntityID<*>)` and "batch updates rows of a table"
- **holds.** the summary paragraph of the family: Only two of the six give a new record its own named type: Diesel by hand, sqlc generated
  - Shown by: The pages above: Diesel NewPost, sqlc CreateAuthorParams; SeaORM ActiveModel for both writes; Ecto struct_or_changeset; jOOQ newRecord(BOOK); Exposed insert block

#### The map's claims

- **holds.** Answer: The second answer comes from the typed SQL tools (Drizzle, Kysely, Prisma): a create takes a new-record type with fillable fields optional, an update takes changed fields plus a filter
  - Shown by: Drizzle insert.ts:151 and update.ts:70-82; Kysely snippets.ts `createPerson(person: NewPerson)`, `.set(updateWith).where('id', '=', id)`; Prisma 7 reference `XOR<UserCreateInput, UserUncheckedCreateInput>`
- **holds.** Answer: both sides allow the application to make the id; UUIDs are commonly made in application code; a caller may usually hand in its own id
  - Shown by: Prisma uuid() "Implemented by Prisma ORM"; Ecto `autogenerate(:binary_id), do: Ecto.UUID.bingenerate()`; Exposed UuidTable "on the client side"; Prisma 8 "Passing an explicit id is accepted"
- **holds in part.** Answer: saving the whole object is safe in the ORMs because they compare it with what was loaded, or check a version column
  - What is true: It is not true of TypeORM, which is in the map's own table. TypeORM's save compares the passed entity with a row it reads again at save time and updates by identifier alone, so a stale entity writes its old values back. A @VersionColumn is only raised, never checked. MikroORM fits the sentence.
  - Shown by: TypeORM 1.1.4 SubjectExecutor.ts `updateQueryBuilder.whereEntity(subject.identifier)`; SubjectChangedColumnsComputer.ts "entity stored in the database"; UpdateQueryBuilder.ts:683-690 adds version `+ 1` to the SET
- **holds in part.** Answer: "only if the row is still in this status" is nowhere an argument of a save method; it is one more term of the filter; a miss is a count of 0, a null, an empty list or an error
  - What is true: True of methods named save. But three tools read pair a record with a condition in one update: jOOQ `executeUpdate(TableRecord<?> record, Condition condition)`, SeaORM `Entity::update(model).validate()?.filter(...)`, and Diesel, whose set also takes the whole entity struct beside a filter.
  - Shown by: jOOQ DSLContext.html; sea-orm 2.0.4 EntityTrait page; diesel.rs all-about-updates "The SQL will set every field present on the Post struct except for the primary key"
- **holds in part.** Answer: a list of updates with own values and own conditions is rare; MikroORM does it internally with one array of conditions and one of values; Drizzle's bulkUpdate matches by key columns only
  - What is true: MikroORM's array is typed FilterQuery[], but the SQL uses only the primary key, the declared concurrencyCheck fields and the version. Any other condition is not rendered. The sentence also leaves out sqlc's :batchexec, the only one read where each item fills the query's own WHERE; the map's table lists it.
  - Shown by: MikroORM v7.2.16 AbstractSqlDriver.ts `const pkProps = meta.primaryKeys.concat(...meta.getOwnConcurrencyCheckKeys())`, then `pkProps.push(meta.versionProperty)`, then params taken only from pkProps; sqlc 1.31.1 query-annotations :batchexec
- **holds.** Answer: Effect's helper: insert takes the insert type with id and times filled; update takes the whole update type and matches by id alone, no status guard
  - Shown by: SqlModel.ts:46-62 and 147-150; t.ts(25,22) "missing the following properties ... id, createdAt, updatedAt". A database-made field is absent from the insert type
- **holds.** Answer: the evidence backs drafts and sets on the update side, because the chat row has two independent fields written by different flows and no version column
  - Shown by: application/core/chat/controllers/user-chat-controller.ts:113-115 writes title; use-cases/reply-to-message.use-case.ts:131-136 writes context; kernel/data/chat/chat.table.ts:21-33 has no version column. A third flow, use-cases/title-chat.use-case.ts:62-64, also writes title, guarded by `title: Option.none()`
- **holds.** Answer: on the insert side it backs either form; the choice is where the id is made, not safety
  - Shown by: MikroORM `RequiredEntityData<Entity> | Entity`; Drizzle and Kysely insert types; Effect insert variant. The Domain-Driven Design half is not in my families
- **holds in part.** Table, Prisma 7: Create generated UserCreateInput†
  - What is true: The type is `XOR<UserCreateInput, UserUncheckedCreateInput>`; the Unchecked form, with `id?`, is left out.
  - Shown by: Prisma 7 client reference and type-safety pages
- **holds.** Table, Prisma 7: Id by database or Prisma, or the caller†; Update { where, data } with extra non-unique fields; no per-record update†; record, P2025 or { count }
  - Shown by: The Prisma 7 verdicts above; the absence covers the reference page
- **holds.** Table, Prisma 8: all cells, with no per-record update found†
  - Shown by: https://www.prisma.io/docs/orm/reference/orm-client: "Passing an explicit id is accepted", "The updated row, or null if none matched"; writes listed are create, createAll, createAndCount, updateFirst, updateAll, updateAndCount, deleteFirst, deleteAll, deleteAndCount, upsert
- **holds.** Table, TypeORM: Create save or insert; Id by decorator or caller†; save(entity) or update(criteria, partialEntity); save([...]) with no condition†; entity or UpdateResult†
  - What is true: The cells are right but omit that save(entity) has no guard at all, not even with a version column.
  - Shown by: Repository.ts at 1.1.4; SubjectExecutor.ts `whereEntity(subject.identifier)`
- **holds.** Table, MikroORM: insert(RequiredEntityData | Entity); Id database or application†; tracked entity plus version, or nativeUpdate; answers
  - Shown by: EntityManager.ts at v7.2.16; entity-manager.md:742 for the application-made id; transactions.md "a `OptimisticLockError` is thrown"
- **holds in part.** Table, MikroORM, Many: a flush calls nativeUpdateMany(entity, where[], data[]), a condition per record
  - What is true: The condition per record is equality on the primary key, the version and declared concurrencyCheck fields only, not a free where.
  - Shown by: AbstractSqlDriver.ts at v7.2.16, the block after `sql += ' where '`
- **holds.** Table, Kysely: all cells, with array insert†, no per-record update† and answers†
  - Shown by: insert-query-builder.ts "you can insert multiple rows by providing an array"; update-result.ts `numUpdatedRows: bigint`; snippets.ts `.returningAll()`. The absence covers the files read
- **holds.** Table, Drizzle: all cells
  - What is true: The other driver that has bulkUpdate also has an Effect form, drizzle-orm/postgres/effect.
  - Shown by: insert.ts:151-155; update.ts:70-82, 606; utils.ts:262-265; repos/drizzle/drizzle-orm/src/postgres/effect/driver.ts bulkUpdate; kernel/data/database.client.ts:1 `drizzle-orm/effect-postgres`
- **holds in part.** Table, Effect: all cells, ending "an update that misses is a defect"
  - What is true: Only update dies. updateVoid does not check: a miss passes in silence.
  - Shown by: SqlModel.ts:158-168 has `Effect.catchTag("NoSuchElementError", Effect.die)`; updateVoid at :169-185 only runs the statement
- **holds.** Table, Diesel: NewPost; Id database or caller†; update(target).set(changes) with a filter†; batch by key; count or row†
  - Shown by: all-about-inserts `(id.eq(1), name.eq("Sean"))`; all-about-updates `.filter`; fn.update "You cannot call filter"; RunQueryDsl "returning the number of rows affected"
- **holds in part.** Table, SeaORM: one ActiveModel†; Id database if unset†; Set attributes, update_many; insert_many†, no per-record update†; stored row† or UpdateResult
  - What is true: The Update cell omits the form nearest to a guarded update of one record: `Entity::update(model).validate()?.filter(...)`, which adds a condition to the id.
  - Shown by: docs.rs sea-orm 2.0.4 EntityTrait example `.filter(fruit::Column::Name.contains("orange"))`; other cells by the SeaORM verdicts above
- **holds in part.** Table, Ecto: struct or changeset†; Id database or adapter†; changeset or update_all; insert_all leaves timestamps; StaleEntryError
  - What is true: The Id cell omits the caller, whose id is tested first ("# Set by user"). The rest is right.
  - Shown by: ecto v3.15.0 schema.ex autogenerate_id; https://ecto.hexdocs.pm/Ecto.Repo.html
- **holds.** Table, sqlc: CreateAuthorParams; Id database in the examples†; Params of the author's UPDATE†; :batchexec; row, count or nothing
  - Shown by: sqlc v1.31.1 insert.html, update.html, query-annotations.html as quoted above
- **holds in part.** Table, jOOQ: record with some fields set†; Id database in the example†; executeUpdate(record, condition); batchUpdate with no condition; a count†
  - What is true: batchUpdate has no condition parameter, but it follows update() semantics, whose documented WHERE can hold the version or timestamp field.
  - Shown by: DSLContext.html; UpdatableRecord.html "AND [version/timestamp fields = version/timestamp values]"
- **holds.** Table, Exposed: block of column values†; table class decides the id†; update({ condition }) { }†; addBatch(id); the number of updated rows
  - Shown by: dsl-crud-operations.html, dao-table-types.html, BatchUpdateStatement API page as quoted above
- **holds in part.** Whole models: none of these shows update(model, where); jOOQ's executeUpdate is closest and writes only the touched fields (not reopened)
  - What is true: The part about jOOQ is confirmed. But two other tools in the same map pair a record with a filter: SeaORM's Entity::update(model).filter(...) and Diesel's set(&whole_struct) with a filter.
  - Shown by: jOOQ "[touched or modified values in record] WHERE [condition]"; SeaORM EntityTrait; Diesel all-about-updates
- **holds.** Whole models: change tracking: the ORM remembers the loaded values and writes only what changed (MikroORM)
  - What is true: For MikroORM. This alone does not guard the same field against a rival. TypeORM works differently: it compares with a fresh read.
  - Shown by: MikroORM unit-of-work.md:85 "Only the fields that actually changed are updated"
- **holds.** Whole models: a version column: MikroORM throws OptimisticLockError
  - Shown by: MikroORM transactions.md:503 "if they don't match, a `OptimisticLockError` is thrown"
- **holds.** Whole models: a version check refuses any overlap, even when two writers touch different fields
  - Shown by: Follows from ChangeSetPersister.ts, where the version sits in every record's condition whatever fields changed; read, not run
- **holds.** Whole models, Insert: the id comes from the clock and random bytes, through a constructor default (Model.ts:919-930)
  - Shown by: Model.ts UuidV7WithGenerate `Uuid.v7Monotonic(clock.currentTimeMillisUnsafe(), SecureRandom.randomBytesUnsafe(16))`; application/core/chat/domain/chat/chat.model.ts:43 `id: Model.UuidV7Insert(ChatId)`
- **holds.** Whole models, Insert, relations: UserMessage.run is required on the select model, so a new user message cannot be a whole UserMessage before its Run exists
  - Shown by: application/core/chat/domain/message/message.model.ts:41 `run: Run.pipe(Model.FieldOnly(['select']))`; use-cases/ask-message.use-case.ts:59-61 builds AskedMessage only after both inserts
- **holds.** Whole models, Update of a Run: the factory answers a whole next Run and the where holds the status it was read in
  - Shown by: application/core/chat/use-cases/reply-to-message.use-case.ts:79-81 `runs.update(to, { id: from.id, status: [from.status] })`; domain/run/run-factory.ts `new StartedRun({ ...queued, status: 'started' })`
- **holds.** Whole models, Update of a chat: unsafe as the table stands; no version column; the rule allows a whole write only under a guard on each field a rival moves
  - What is true: The danger is reasoned from the code, as the map says, not shown by a run. The map omits the third writer, title-chat.use-case.ts:62-64.
  - Shown by: user-chat-controller.ts:113-115; reply-to-message.use-case.ts:131-136; chat.table.ts:21-33; .claude/rules/data/repositories.md:91-93 "runs under a guard on the field each rival write moves"
- **holds.** Drafts and sets: insert of a new-record type in Drizzle, Kysely, Diesel, sqlc and Prisma 8 (five bullets)
  - Shown by: insert.ts:151-155; Kysely snippets.ts; Diesel getting-started; sqlc insert.html; Prisma 8 orm-client, each quoted above
- **holds.** Drafts and sets: Drizzle's where names the old value of the very column being set (update.ts:606); Kysely, Prisma, TypeORM and MikroORM have the same form
  - Shown by: update.ts:605-606 `.set({ color: 'red' }) .where(and(eq(cars.color, 'green'), eq(cars.brand, 'BMW')))`; Repository.ts update; EntityManager.ts nativeUpdate
- **holds.** Drafts and sets: Kysely and Drizzle derive all three types from one table; Effect's Model.Class derives them from one model
  - Shown by: Kysely snippets.ts Person, NewPerson, PersonUpdate; Drizzle table.ts InferSelectModel and InferInsertModel, update.ts PgUpdateSetSource; Model.ts:38
- **holds.** Drafts and sets: a missed condition is quiet; Prisma's guide checks count === 0; the project turns a miss into a defect
  - Shown by: Prisma transactions page `if (seats.count === 0) {`; chat.repository.ts:98-101 `Effect.filterOrFail(...)` with `DbQuery.orDie`; run.repository.ts:99-102
- **holds.** Drafts and sets: with a bare set, a Run "completed" with no usage would type-check; a set typed by variant prevents that
  - Shown by: Every key of PgUpdateSetSource is optional, update.ts:75; run.model.ts:107-112 CompletedRun requires assistantMessageId and usage. Read, not compiled
- **holds.** The draft itself: none of the sources shows a domain factory that answers a named draft
  - Shown by: None of my families' cited pages shows one; Diesel's NewPost and Kysely's NewPerson are insert inputs. It covers only the pages read
- **holds in part.** List form: MikroORM's nativeUpdateMany is the nearest match; it throws when fewer rows changed than were sent
  - What is true: nativeUpdateMany itself does not throw. The check is in ChangeSetPersister, and only for entities with a version or a concurrencyCheck field. The where array is also not free: only key, concurrencyCheck and version values are used.
  - Shown by: AbstractSqlDriver.ts:1580 ends in `return res`; ChangeSetPersister.ts `(meta.ownsVersionProperty() || meta.getOwnConcurrencyCheckKeys().length > 0) && res.affectedRows < changeSets.length`
- **holds.** List form: bulkUpdate matches by key equality, cannot test a status and change it, and is not in the project's driver, where a search for bulk finds nothing
  - What is true: It can guard on a column it does not change, through a second `by` column.
  - Shown by: utils.ts:262-265; `git grep -i bulk` over repos/drizzle/drizzle-orm/src/effect-postgres and pg-core gave no line; kernel/data/database.client.ts:1
- **holds in part.** List form: two forms are left, one hand-written statement or one update per record in the caller's transaction; a loop in the repository would break write-opens-no-transaction
  - What is true: The rule is read correctly. "Two forms" assumes the driver stays; moving to drizzle-orm/postgres/effect would add bulkUpdate with `by: [id, status]`, but only where the status itself does not change.
  - Shown by: .claude/rules/data/repositories.md:78 "a write is one statement and opens no transaction"; repos/drizzle/drizzle-orm/src/postgres/effect/driver.ts bulkUpdate
- **holds.** Effect: insert and update signatures at SqlModel.ts:46-62; the caller fills id and times with Group.insert.makeEffect
  - Shown by: SqlModel.ts:46-62; 10_basics.ts:113-124
- **holds in part.** Effect: a stored entity is not that insert value
  - What is true: Only for models with Overrideable times, which the project's models have. With an application-made id and a plain time field the stored entity is accepted.
  - Shown by: Recompiled t.ts: error at line 24 for Order, none for AppOrder; the project uses Model.DateTimeInsertFromDate (chat.model.ts:42, run.model.ts:71)
- **holds in part.** Effect: update matches by id only plus the soft-delete filter; a miss is a defect (SqlModel.ts:161)
  - What is true: True of update. updateVoid gives no sign of a miss.
  - Shown by: SqlModel.ts:158-185
- **holds.** Effect, many: makeResolvers batches insert, insertVoid, findById and delete, not update; updateValues is only a fragment
  - Shown by: SqlModel.ts makeResolvers result type; Statement.ts:598-611 "Update multiple rows"; packages/sql/pg/test/Client.integration.test.ts:67-80
- **holds.** Project: uses Model.Class but not makeRepository
  - Shown by: `git grep -n -E 'makeRepository|makeResolvers' -- application kernel packages apps` printed nothing; chat.model.ts:36 `Model.Class<Chat>`
- **holds.** Project, Insert: the repository runs the insert constructor and encodes the row; the three repositories take fields without id or times
  - Shown by: packages/schema/schema-row-codec.ts:63-72, 118-119; chat.repository.ts:18-20; run.model.ts:128-136; message.model.ts:68-73
- **refuted.** Project, Insert: the id and time columns have no database default (packages/db/db-column.ts:12-19), so the application must make them
  - What is true: The id column has a database default: `uuid().primaryKey().default(sql`uuidv7()`)`. Only createdAt and updatedAt have none. The application makes the id by choice, so "let the database make the id" is a real option the map rules out by mistake.
  - Shown by: packages/db/db-column.ts:12-15; kernel/data/migrations/20261222142056_init/migration.sql:6 `"id" uuid PRIMARY KEY DEFAULT uuidv7()`; the times at db-column.ts:17-19 have only `.notNull()`
- **holds.** Project, Update: takes a where with a guard, and writes only the fields given plus updatedAt
  - Shown by: run.repository.ts:20-22, 40-43; schema-row-codec.ts:121-138; chat.model.ts:38-49 `Schema.withConstructorDefault(Effect.succeedNone)` on context and title. For a Run the given set is the whole next Run
- **holds.** Project: the repositories are mixed; a miss is a defect
  - Shown by: chat.repository.ts:26 ChatSet and :98-101; run.repository.ts:40-43 and :99-102
- **holds.** Recommendation, Update: ordinary in Drizzle, Kysely and Prisma
  - Shown by: The three tools' update verdicts above
- **holds in part.** Recommendation, Update: set + where is the only form read here in which the caller states the condition in the write itself
  - What is true: The where is what carries the condition, not the partial set. jOOQ's executeUpdate(record, condition) and SeaORM's update(model).filter(...) state it beside a record. The project's own Run update is a whole variant plus a where too.
  - Shown by: jOOQ DSLContext.html; SeaORM EntityTrait; run.repository.ts:40-43 `update: <T extends Run>(set: T, where: RunUpdateWhere)`
- **holds in part.** Recommendation: whole-model tools add change tracking or a version column; this codebase has neither
  - What is true: The codebase has neither. But TypeORM's save adds neither in a way that protects a stale write.
  - Shown by: chat.table.ts:21-33; TypeORM SubjectExecutor.ts `whereEntity(subject.identifier)`
- **not judged.** Recommendation: for chats a whole-model update would need a version column, and a rename during a long reply would make one write fail
  - What is true: It depends on where a future flow would read the version. completeRun today reads no chat; it writes by started.chatId.
  - Shown by: reply-to-message.use-case.ts:131-136
- **holds.** Recommendation: for Runs both options come out nearly the same
  - Shown by: run.model.ts:69-117: every variant holds all columns, and chatId, userId and userMessageId are kept out of the update variant; run.repository.ts:40-43
- **holds.** Recommendation, Insert: Effect's own form, the caller runs Model.insert.makeEffect and the repository takes the result
  - Shown by: 10_basics.ts:113-124
- **holds.** Recommendation: an insert type with id and times optional is the closest match to Drizzle, Kysely and Prisma 8, as it also accepts an id the caller has
  - Shown by: Drizzle operations.ts OptionalKeyOnly; Kysely `Generated<S> = ColumnType<S, S | undefined, S>`; Prisma 8 "Passing an explicit id is accepted"
- **holds.** Recommendation: MikroORM offers insert(entity or new-record data) beside nativeUpdate(where, data)
  - Shown by: EntityManager.ts at v7.2.16, insert and nativeUpdate signatures
- **holds.** Left open 1: in the ask flow the Run is built from the stored message (ask-message.use-case.ts:59-60)
  - Shown by: ask-message.use-case.ts:59-60 `const stored = yield* messages.insert(...)`, `runs.insert(RunFactory.queue(stored))`
- **holds.** Left open 3: every chat update call writes one record; the one loop is over prices; no ready-made call in the pinned Drizzle driver gives a guarded list
  - Shown by: `git grep -n -E '\.update\('` over application, kernel, packages and apps shows single-record chat and Run calls; llm-price-store.service.ts:59-73 `Effect.forEach(updated, ...)`; no bulk method in effect-postgres
- **holds.** Left open 4: MikroORM fails the whole flush when conditions miss
  - What is true: Only for entities with a version or a concurrencyCheck field.
  - Shown by: transactions.md:529 "a `OptimisticLockError` is thrown and the active transaction rolled back"; ChangeSetPersister.ts guard
- **holds in part.** Unverified section: no tool's docs show a literal "only if the status is still X" update; nearest are Prisma's version, EF Core's token and Drizzle's colour
  - What is true: No docs in my families show a status transition. But TypeORM's docs filter an update by a status column: `await repository.update([{ status: "expired" }, { flagged: true }], { active: false })`, commented "WHERE status = 'expired' OR flagged = true". That is closer than the map's list.
  - Shown by: https://raw.githubusercontent.com/typeorm/typeorm/1.1.4/apps/website/docs/working-with-entity-manager/6-repository-api.md:157-160
- **holds.** Unverified section: that Effect refuses a stored entity rests on a check not rerun
  - What is true: I reran it. It is refused for the model with Overrideable times and accepted for the model with an application-made id and a plain time.
  - Shown by: tsc 7.0.2 on a copy of t.ts: errors at 24, 25 and 26 only

#### Left out of the research

- Drizzle's own Effect schemas for writes: createInsertSchema and createUpdateSchema in drizzle-orm/effect-schema give a checked new-record schema and a checked partial-update schema from the table. The project already uses createSelectSchema from that module (kernel/data/chat/chat.table.ts:2, 46). Source: repos/drizzle/drizzle-orm/src/effect-schema/schema.ts:111-125.
- Drizzle's Effect-native driver, drizzle-orm/postgres/effect, has bulkInsert and bulkUpdate as Effects. The sweep cites the file, but the map says only "another driver than the project's" and does not name it as an option. Sources: repos/drizzle/drizzle-orm/src/postgres/effect/driver.ts; repos/drizzle/changelogs/drizzle-orm/1.0.0-rc.6.md ("Added Effect drivers for Drizzle Postgres ... Require `effect` 4.1.3 or later").
- SeaORM's guarded update of one record, `Entity::update(model).validate()?.filter(...)`, is in the sweep but missing from the map's table and from its argument on update(model, where). Source: https://docs.rs/sea-orm/2.0.4/sea_orm/entity/trait.EntityTrait.html.
- TypeORM's save path: it reads the row again, compares with that, and updates by identifier with no version check, so it is a widely used whole-object save without the safety the map ascribes to ORMs. Sources at https://github.com/typeorm/typeorm/tree/1.1.4/packages/typeorm/src/persistence: SubjectExecutor.ts, SubjectDatabaseEntityLoader.ts, SubjectChangedColumnsComputer.ts.
- Sequelize, a widely used TypeScript and JavaScript ORM: `User.update({ lastName: 'Doe' }, { where: { lastName: null } })` is literally update(set, where), and it has an optional version lock. Sources: https://sequelize.org/docs/v6/core-concepts/model-querying-basics/ ("Simple UPDATE queries"); https://sequelize.org/docs/v6/other-topics/optimistic-locking/ ("Optimistic locking is disabled by default and can be enabled by setting the version property to true").
- Haskell's persistent, for the family that types a new record apart: insert takes the record and answers its key, insertKey takes a caller-made key, and updateWhere takes filters plus updates. Source: https://hackage.haskell.org/package/persistent/docs/Database-Persist-Class.html (`insert :: ... record -> ReaderT backend m (Key record)`; `insertKey :: ... Key record -> record -> ...`; `updateWhere :: ... [Filter record] -> [Update record] -> ...`).

