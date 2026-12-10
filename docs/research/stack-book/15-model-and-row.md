## Глава 15. Модель и строка: `Model.Class`, таблицы, ключи, ограничения, миграции

### Зачем эта глава

Глава 14 (тактическое моделирование) дала понятию форму и правила. Эта кладёт его данные: модель с
вариантами, таблицу с ключами и ограничениями, сущность слоя данных, репозиторий и миграцию. Она
отвечает на вторую половину Вашего вопроса от 10.12: "how organise data structures and database
entities". После неё Вы проследите строку до модели и обратно без класса-маппера и разложите данные
нового понятия так, как ждёт шаблон. Что делает каждое ограничение в Postgres, объясняет [гл. 5,
Postgres и Drizzle](05-postgres-drizzle.md#p-constraints); здесь — почему у нас выбрано именно оно.

<a id="fig-15-1"></a>
![Модель — кодек своей строки, маппера нет](figures/n15-model-row-codec.svg)
*Рис. 15.1 — Модель — кодек своей строки: `RowCodec` декодирует строку в модель и кодирует вариант
модели в строку, а между ними нет класса-маппера.*

<a id="p-data-mapper"></a>
### 15.1 Модель и строка — Data Mapper без класса-маппера

#### Определение

**Модель** — тип записи, как его видит предметная область: бренды, `Option`, `Date`. **Строка** —
та же запись, как её хранит база: `uuid`, `null`, `timestamptz`. **Сущность** (`ChatEntity`,
`RunColumns`) — строка в типах слоя данных, форма, которую возвращает каждое чтение. Перевод между
моделью и строкой — классический **Data Mapper**: "A layer of mappers that moves data between
objects and a database while keeping them independent of each other and the mapper itself"
([Fowler](https://martinfowler.com/eaaCatalog/dataMapper.html)). Зачем: предметная область не знает,
как хранятся данные. Цена классического варианта: класс-маппер на каждую модель, третий список тех
же полей.

#### У нас

Модель **сама** кодек своей строки: её закодированная сторона — сущность, сторона типа — то, что
читают правила. Поэтому маппера нет: сервис кодирует строку статиками `RowCodec`, которые принимают
модель ([`schema-row-codec.ts:89-118`](../../../packages/schema/schema-row-codec.ts#L89-L118)):

```ts
// application/chat/services/run.service.ts:39-44
const create = Effect.fn('RunService.create')(function* (fields: RunCreate) {
  const { set, row } = yield* RowCodec.makeInsert(Run)(fields)

  yield* runs.insert(row)
  return new Run(set)
})
```

`makeInsert` строит значение вариантом `insert` (тот создаёт id, `createdAt` и `updatedAt`) и
кодирует его в строку; репозиторий берёт полную строку таблицы, так что колонка, которой нет у
модели, не пройдёт `make typecheck`. Чтение идёт обратно: строка из репозитория декодируется
моделью, и `null` колонки становится `Option.none()`:

```ts
// application/chat/services/run.service.ts:46-48
const getOne = Effect.fn('RunService.getOne')(
  (where: RunWhere) => runs.selectOne(Where.encode(where)),
  Effect.flatMap((row) => RowCodec.decodeOne(Run)(row)),
```

Обновление кодирует вариант `update`: `makeUpdate` оставляет в строке только поля, которые ему
передали, и `updatedAt`, так что колонку, которую тем временем поменял другой писатель, оно не
затрёт ([`row-codec.md`](../../../.claude/rules/drizzle/row-codec.md)). Сущность чата вкладывает
колонки своего Run на один уровень:

```ts
// kernel/data/chat/chat.entity.ts:12-15
export const ChatEntity = Schema.Struct({
  ...ChatColumns.fields,
  run: Schema.NullOr(RunColumns),
})
```
 Статус: Data Mapper **применён** (`RowCodec` и `Model.Class`). Цена: модель
говорит, как строка хранит значение (`Schema.OptionFromNullOr`, `Date`), а вторая форма хранения той
же модели вернёт отдельный маппер
([`database.md:113-114`](../../knowledge/database.md#entities-and-models)).

Подробнее: [`database.md:73-121`](../../knowledge/database.md#entities-and-models) — сущности и
модели; [`row-codec.md`](../../../.claude/rules/drizzle/row-codec.md) — правило;
[старая книга, гл. 21][pb-L4160] — Repository и Data Mapper.

<a id="p-variant-schemas"></a>
### 15.2 Variant schemas — одна модель, схема на каждое использование

#### Определение

Один список полей, из которого `Model.Class` выводит шесть схем: `select` (сам класс, что
декодирует чтение), `insert` и `update` (что кодирует запись), `json`, `jsonCreate`, `jsonUpdate`
(провод API). Каждое поле говорит, в каких вариантах оно есть. Зачем: новое поле в одном месте
решает, может ли его менять обновление и уходит ли оно клиенту. Цена: модуль `Model` помечен
`@stability unstable`, и релиз Effect может его изменить.

#### Из источника

```ts
class User extends Model.Class<User>("User")({
  id: Model.GeneratedByDb(S.Number),
  email: S.String,
  passwordHash: Model.Sensitive(S.String),
}) {}
```

[Доклад, слайды
1361-1365](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L1361-L1365),
[видео 26:00](https://youtu.be/_tSGby_q890?t=1560).

#### У нас

В `Run` ([`run.model.ts:68-90`](../../../application/chat/domain/run.model.ts#L68-L90)):
`Model.UuidV7Insert(RunId)` делает id во вставке, а не в базе, как `GeneratedByDb` из слайда;
`Model.FieldExcept(['update', 'jsonUpdate'])` на `chatId`, `userId`, `userMessageId` — поле пишут
один раз; `Model.Sensitive` на `failure` и `usage` — их нет ни в одном json-варианте, так что текст
ошибки провайдера и цена ответа не уходят клиенту; `Model.DateTimeUpdateFromDate` двигает
`updatedAt` при каждом обновлении. В `Chat` поле `run` — `Model.FieldOnly(['select'])`: новейший
Run читается с чатом, но никогда не пишется им
([`chat.model.ts:59-62`](../../../application/chat/domain/chat.model.ts#L59-L62)). Статус:
**применён**. Цена, кроме нестабильного модуля: из шести вариантов приложение читает четыре
(класс, `insert`, `update`, `json`); каждое время — отдельное чтение часов, поэтому на живых часах
`createdAt` и `updatedAt` новой записи могут разойтись на миллисекунду (61 из 200 000 Run, собранных
под `it.live`), и ничто не должно полагаться на их равенство
([`decisions.md:851-856`](../../knowledge/decisions.md#models-with-variants)).

<a id="fig-15-2"></a>
![Поля Run по шести вариантам Model.Class: Sensitive не идут на провод, id и времена создаёт
вариант.](figures/16-variant-matrix.svg)
*Рис. 15.2 — Поля Run по шести вариантам `Model.Class`: `Sensitive` не доходят до провода, id и
времена делает вариант.*

Подробнее: [`decisions.md:786-885`](../../knowledge/decisions.md#models-with-variants) — что
отвергли и чего стоит;
[`Model.ts`](../../../repos/effect/packages/effect/src/schema/Model.ts) — исходник модуля (Effect
4.2.0).

<a id="p-keys-ownership"></a>
### 15.3 Ключи и владелец

**Первичный ключ — uuid v7, его делает приложение.** `DbColumn.id()` объявляет `uuid` с
`DEFAULT uuidv7()`, но этот default служит только SQL, написанному руками; id новой записи делает
вариант вставки: время берётся из `Clock` Effect, остальное — случайные байты
([`Model.ts:919-930`](../../../repos/effect/packages/effect/src/schema/Model.ts#L919-L930)).
Поэтому ids растут со временем, а `TestClock` в тестах держит их время. Цена: случайную часть тест
не закрепит и проверяет только форму id (`isUuidV7`).

**Составной внешний ключ несёт владельца.** 24.11 Вы спросили: "what if we will forgot to pass
userId … any user could delete any chat. I think this should be part of business logic". Ответов
два. Первый — тип: `where` вызова от имени пользователя требует `userId`
(`SetRequired<ChatWhere, 'userId'>`,
[`chat.service.ts:27`](../../../application/chat/services/chat.service.ts#L27)), и вызов без него не
компилируется. Второй — база: `runs.user_id` повторяет `chats.user_id`, и ключ над парой колонок
не даст им разойтись:

```ts
// kernel/data/chat/run.table.ts:69-74
// One key over both columns, so `user_id` can only name the owner of `chat_id`.
foreignKey({
  name: 'runs_chat_id_user_id_fk',
  columns: [table.chatId, table.userId],
  foreignColumns: [chats.id, chats.userId],
}).onDelete('cascade'),
```

Целью ключа служит `unique('chats_id_user_id_unique')`
([`chat.table.ts:40`](../../../kernel/data/chat/chat.table.ts#L40)). Чужой Run теперь читается как
отсутствующий, без связи с чатом и без проверки после чтения. Ключ проверен e2e-тестом сущности:
"refuses a Run of another user than its chat's through the key over both"
([`run.entity.e2e.ts:197`](../../../kernel/data/__e2e__/chat/run.entity.e2e.ts#L197)); такой же
ключ держит `messages`. Цена: лишняя колонка и широкий ключ
на `messages` и `runs`, и каждая вставка пишет владельца, взятого из записи, за которой идёт
([`decisions.md:1302-1321`](../../knowledge/decisions.md#the-owner-on-a-chats-records)).

<a id="p-constraints-ours"></a>
### 15.4 Ограничения и колонка статуса

**Статус — `pgEnum` из кортежа, который экспортирует таблица:**

```ts
// kernel/data/chat/run.table.ts:40-42
export const runStatuses = ['queued', 'generating', 'done', 'failed'] as const

export const runStatus = pgEnum('run_status', runStatuses)
```

**`CHECK` связывает статус с колонками.** Вот что из них сгенерировал drizzle-kit:

```sql
-- kernel/data/migrations/20261126125848_init/migration.sql:36-38
CONSTRAINT "runs_failure_check" CHECK (("status" = 'failed') = ("failure" is not null)),
CONSTRAINT "runs_assistant_message_id_check" CHECK (("status" = 'done') = ("assistant_message_id" is not null)),
CONSTRAINT "runs_usage_check" CHECK (("status" = 'done') = ("usage" is not null))
```

**Правило над многими строками — частичный уникальный индекс**: один активный Run на чат.

```sql
-- kernel/data/migrations/20261126125848_init/migration.sql:55
CREATE UNIQUE INDEX "runs_chat_id_active_index" ON "runs" ("chat_id") WHERE "status" in ('queued', 'generating');
```

**Значение объявлено дважды.** Модель объявляет свой `RunStatus`, таблица — свой `runStatuses`, и
модель таблицу не импортирует: иначе она тянула бы слой данных и бэкенд в каждого, кто её
импортирует (Ваши слова 25.11: "if model will import kernel data this is wrong, it very easy to
include backend"). `CHECK` — страховка, которая никогда не строже бренда: `chats_title_check`
запрещает пробелы по краям и пустую строку, но длину не ограничивает, а `ChatTitle` запрещает по
краям любые пробельные символы и ограничивает длину 120 знаками — это правило только предметной
области
([`database.md:46-50`](../../knowledge/database.md#schema-and-entity-files)). Цена: два объявления
держат в согласии. Ловят расхождение `make typecheck` в сервисе, тест `run.service.test.ts`, что
сравнивает списки активных статусов, и `make migration-check` при изменённом литерале
([`decisions.md:1184-1217`](../../knowledge/decisions.md#checks-kept-in-the-tables)).

Подробнее: [Postgres: Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) —
все виды ограничений; [`database.md:14-71`](../../knowledge/database.md#schema-and-entity-files) —
имена и правила схемы.

<a id="p-migrations-ours"></a>
### 15.5 Миграции в нашем процессе

Таблицы — единственное объявление схемы. `make migration NAME=<name>` запускает drizzle-kit: он
сравнивает таблицы с последним снимком и пишет `migration.sql` и `snapshot.json`, без базы. Пока
развёрнутая база не держит данных, миграция одна — `init`: при каждом изменении таблицы папку
`kernel/data/migrations/` удаляют и пересоздают через `make migration NAME=init`, а локальную базу —
через `make reset && make app-start`
([`decisions.md:2118-2134`](../../knowledge/decisions.md#one-initial-migration)). Приложения при
старте не мигрируют: стек применяет миграции при каждом развёртывании через свойство `migrations`
ресурса базы
([`database.resource.ts:37-42`](../../../runtime/resources/database.resource.ts#L37-L42)). `make
migration-check` — сухой прогон drizzle-kit: локально мягкий (считает и незакоммиченные папки), в CI
строгий. Ради этого Drizzle и остался после двухдневной пробы Effect SQL, которая миграций не
генерирует: "I don't want write migrations manually" (24.11). Цена: каждое изменение схемы
пересоздаёт локальные базы, а две ветки с изменённой таблицей встречаются двумя `init`.

Подробнее: [`database.md:347-378`](../../knowledge/database.md#migrations) — команды;
[drizzle-kit: migrations](../../../repos/drizzle/drizzle-kit/skills/drizzle/migrations.md) —
папка, снимки, ошибки.

<a id="p-repository-shape"></a>
### 15.6 Форма репозитория

Репозиторий — один на хранилище, говорит сущностями, по одному методу на глагол. Запись берёт
`Set` (колонки, которые меняет; пустой не компилируется) и `Where`, чей ключ обязателен (`Keyed`), а
пустой фильтр `DbFilter.encode` превращает в `` sql`false` ``, так что запись без `WHERE` не
пройдёт. Промах записи — дефект:

```ts
// kernel/data/chat/run.repository.ts:32-42
update: Effect.fn('RunRepository.update')(
  (set, where) =>
    db
      .update(runs)
      .set(Struct.pick(set, RunStatement.setColumns))
      .where(DbFilter.encode(runs, where))
      .returning({ id: runs.id }),
  Effect.filterOrFail((rows) => Arr.isReadonlyArrayNonEmpty(rows)),
  Effect.asVoid,
  DbQuery.orDie,
),
```

Сервис говорит значениями модели (`{ id, status }`), а `Where.encode` переводит их в фильтр Drizzle,
так что операторы Drizzle не попадают в сервис. Статусы: Repository — **применён**; Query Object —
**частично** (типизированный `where`).

Подробнее: [`database.md:145-216`](../../knowledge/database.md#repositories) — оба вида `where`;
[`repositories.md`](../../../.claude/rules/drizzle/repositories.md),
[`where.md`](../../../.claude/rules/drizzle/where.md) — правила.

### Запомнить

- Модель — кодек своей строки: закодированная сторона — сущность, сторона типа — для правил, и
  класса-маппера между ними нет.
- Вариант `insert` делает id и времена, `update` двигает `updatedAt`, `Sensitive` не уходит клиенту.
- Составной ключ `(chat_id, user_id)` держит владельца в базе, а `where` с обязательным `userId` — в
  типе.
- Значение объявлено в модели и в таблице; `CHECK` — страховка, никогда не строже бренда.
- До первых данных в развёрнутой базе миграция одна — `init`, и её пересоздают.

### Применить

Продолжите worktree `book-ch14-cancel` из [гл. 14](14-tactical-modelling.md) или создайте
`book-ch15-migration`. После отбросьте правки (`git restore .`, новые файлы — `rm` по имени из
`git status`), затем `make worktree-remove DIR=<путь>` и `git branch -D wt/<имя>`.

1. Файлы: `kernel/data/chat/run.table.ts`, `application/chat/domain/run.model.ts`,
   `kernel/data/migrations/`.
2. Добавьте `cancelled` в кортеж `runStatuses`.
3. `make migration-check` — прочтите SQL, который он печатает.
4. Пересоздайте `init`, как велит [`database.md:364-372`](../../knowledge/database.md#migrations);
   `make check`.
5. Ответьте: какой `CHECK` должен измениться, если отменённый Run хранит причину в `failure`?

<details><summary>Ответ</summary>

`runs_failure_check`: сейчас `failure` есть ровно у `failed`. Новое условие —
`("status" in ('failed', 'cancelled')) = ("failure" is not null)`; набросок, не компилировался.
Пересозданный `init` объявит `CREATE TYPE "run_status"` уже с пятью значениями.

</details>

### Проверить себя

1. Почему между сущностью и моделью нет класса-маппера?
2. Что отказывает ключ `runs_chat_id_user_id_fk`?
3. Что строже для заголовка чата — модель или таблица, и почему?

<details><summary>Ответы</summary>

1. Модель сама кодек строки: её закодированная сторона — сущность, а `RowCodec` кодирует через
   варианты (§15.1).
2. Run, чей `user_id` не равен владельцу его чата (§15.3).
3. Модель: `ChatTitle` ограничивает длину и все пробельные символы, а `CHECK` — страховка, не строже
   бренда (§15.4).

</details>

[pb-L4160]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L4160
