## Глава 5. Postgres и Drizzle: схема, запросы, транзакции, миграции

### Зачем эта глава

Глава учит читать нашу схему и наши запросы так, как их выполняет Postgres, и предсказывать, что
сделают два одновременных запроса. Она отвечает на два Ваших вопроса: «left join lateral … what is
lateral?» и «explain me again» (11-11) и «transaction? As I understand it will lock row until
transaction commit» (11-23). После неё Вы скажете, что запрещает каждое ограничение `runs`, и кто из
двух запросов ждёт, а кто падает.

<a id="fig-5-1"></a>
![LATERAL: самый новый Run на каждый чат](figures/n05-lateral-join.svg)

*Рис. 5.1 — Для каждой строки `chats` подзапрос `LATERAL` берёт из `runs` один самый новый Run
этого чата; чат без Run получает `null`.*

<a id="p-constraints"></a>
### 5.1 Ключи и ограничения — что таблица отказывается хранить

#### Определение

Ограничение (constraint) — правило, которое Postgres проверяет при каждой записи; запись, которая
его нарушает, база отклоняет. Оно нужно потому, что приложение проверяет правило до записи, а между
проверкой и записью успевает вмешаться другой запрос; ограничение — последняя линия, которую обойти
нельзя. Каждое ограничение таблицы `runs` (`run.table.ts:44-86`,
[код](../../../kernel/data/chat/run.table.ts#L44-L86)) отказывает в своём:

- **Primary key** `id` (`DbColumn.id()`): отказывает второй строке с тем же `id` и `NULL`.
- **Foreign key с `ON DELETE CASCADE`** `assistant_message_id → messages.id`: отказывает ссылке на
  несуществующее сообщение; удаление сообщения удаляет и Run.
- **Составной foreign key** `(chat_id, user_id) → chats(id, user_id)`: отказывает Run, чей
  `user_id` — не владелец чата. Ключ по двум столбцам, поэтому `user_id` не может «соврать».
  Второй такой ключ, `(user_message_id, chat_id) → messages(id, chat_id)`, не даёт сослаться на
  сообщение из другого чата.
- **`CHECK`** `runs_failure_check`: `(status = 'failed') = (failure is not null)` — отказывает
  упавшему Run без причины и причине у не упавшего.
- **Unique** `runs_assistant_message_id_unique`: отказывает второму Run с тем же ответом.
- **Partial unique index** `runs_chat_id_active_index`: уникальный индекс только по строкам, где
  выполнено условие (`WHERE status in ('queued', 'generating')`). Отказывает второму *активному*
  Run в чате; завершённых (`done`, `failed`) — сколько угодно.

```ts
// kernel/data/chat/run.table.ts:81-83
uniqueIndex('runs_chat_id_active_index')
  .on(table.chatId)
  .where(inArray(table.status, activeRunStatuses)),
```

Цена: отказ базы приходит как ошибка SQL, и приложение должно проверить то же правило заранее, иначе
пользователь вместо понятного отказа получит 500 (разбор в гл. 16, согласованность).

#### Из источника

Postgres о частичном индексе: «A partial index is an index built over a subset of a table»
([Partial Indexes](https://www.postgresql.org/docs/current/indexes-partial.html)).

#### У нас

`run.table.ts:44-86`; как таблица становится моделью — гл. 15, модель и строка.

Подробнее: [Postgres: Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) —
все виды ограничений; [database.md › Schema and entity
files](../../../docs/knowledge/database.md#L14-L71) — наши правила для таблиц.

<a id="p-lateral"></a>
### 5.2 Join и `LATERAL` — самая новая строка на родителя

#### Определение

**Inner join** оставляет только пары строк, у которых условие совпало: чат без Run пропадёт.
**Left join** оставляет каждую строку слева, а справа подставляет `NULL`, если пары нет.

**`LATERAL`** — слово перед подзапросом во `FROM`, которое разрешает подзапросу читать столбцы
таблицы, стоящей перед ним. Без него подзапрос выполняется один раз сам по себе и не знает, какой
сейчас чат. С ним Postgres выполняет подзапрос для каждой строки слева, как цикл
`for chat of chats`. Поэтому «каждый чат с самым новым Run» — это (набросок, не выполнялся):

```sql
SELECT chats.*, run.*
FROM chats
LEFT JOIN LATERAL (
  SELECT * FROM runs
  WHERE runs.chat_id = chats.id          -- читает строку слева: это и даёт LATERAL
  ORDER BY created_at DESC, id DESC
  LIMIT 1
) AS run ON true;
```

`ON true`: условие связи уже внутри подзапроса. Цена: подзапрос выполняется на каждую строку слева;
дёшево, пока на `(chat_id, …)` есть индекс, и дорого без него.

#### Из источника

«This allows them to reference columns provided by preceding `FROM` items. (Without `LATERAL`, each
subquery is evaluated independently and so cannot cross-reference any other `FROM` item.)»
([LATERAL
Subqueries](https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-LATERAL)).

#### У нас

Репозиторий чатов просит ровно это реляционным запросом Drizzle
([`chat.repository.ts:17, 54`](../../../kernel/data/chat/chat.repository.ts#L17-L54)):

```ts
const withNewestRun = { run: { orderBy: EntityOrder.newestFirst } } as const
// …
(where) => db.query.chats.findFirst({ where, with: withNewestRun }),
```

Отношение `run` объявлено как `r.one.runs(...)` с комментарием «One of many, so a read orders it:
one lateral join» (`relations.ts:13-14`). SQL, который Drizzle 1.0.0-rc.6 строит из этого запроса
(выведен скриптом через драйвер `pg-proxy` с нашими `relations`; тот же класс `PgDialect`, что у
`effect-postgres`; списки столбцов сокращены до `…`):

```sql
select "d0"."id" as "id", …, "run"."r" as "run" from "chats" as "d0"
left join lateral(select row_to_json("t".*) "r" from (select "d1"."id" as "id", …
  from "runs" as "d1" where "d0"."id" = "d1"."chat_id"
  order by "d1"."created_at" desc, "d1"."id" desc limit $1) as "t") as "run" on true
where "d0"."id" = $2 limit $3
```

`row_to_json` кладёт Run в один JSON-столбец; из него Drizzle собирает `run: { … } | null`.

Подробнее: [Drizzle: relational queries](https://orm.drizzle.team/docs/relations) — `with`,
`orderBy`; [database.md › Relations](../../../docs/knowledge/database.md#L123-L143) — наши правила.

<a id="p-transaction"></a>
### 5.3 Транзакция, изоляция и блокировки — что видят и чего ждут два запроса

#### Определение

**Транзакция** — группа команд между `BEGIN` и `COMMIT`, которая сохраняется целиком или не
сохраняется вовсе (`ROLLBACK`). Нужна, чтобы сообщение пользователя и его Run не оказались в базе
порознь. **Уровень изоляции** решает, что транзакция видит из чужих изменений. По умолчанию в
Postgres это **Read Committed**: каждая команда видит закоммиченное до начала *этой команды* и не
видит чужого незакоммиченного.

Блокировки, по командам:

- **Обычный `SELECT` строк не блокирует.** Ваша модель от 11-23 верна для записи, не для чтения:
  чтение берёт только табличную блокировку `ACCESS SHARE`, которая мешает лишь командам вроде
  `DROP TABLE`. Два запроса могут прочитать «активного Run нет» одновременно.
- **`UPDATE` и `DELETE` блокируют изменённые строки до `COMMIT`.** Второй писатель той же строки
  ждёт; когда первый закоммитил, второй заново проверяет свой `WHERE` на новой версии строки. Наш
  `UPDATE … WHERE id = $1 AND status = 'queued'` у проигравшего находит ноль строк, и репозиторий
  падает (`run.repository.ts:32-42`).
- **`INSERT` под уникальным индексом** ждёт, если такой же ключ вставила незакоммиченная транзакция,
  и падает с нарушением уникальности, когда та коммитит.

<a id="fig-5-2"></a>
![Гонка двух транзакций на уникальном индексе](figures/n05-race-two-tx.svg)

*Рис. 5.2 — Гонка двух вопросов в одном чате: B ждёт на индексе, пока A не закоммитит, и получает
ошибку уникальности.*

```
A: BEGIN; SELECT … активного нет            B: BEGIN; SELECT … активного нет
A: INSERT runs (chat 1, queued)  ── ок
                                            B: INSERT runs (chat 1, queued) ── ждёт A
A: COMMIT
                                            B: ошибка runs_chat_id_active_index → ROLLBACK
```

`SELECT … FOR UPDATE` блокировал бы прочитанные строки, и проигравший ждал бы ещё на чтении. Мы его
не используем: правило держит сама запись (частичный индекс, `UPDATE … WHERE`), а проверка остаётся
чистой функцией над обычным чтением
([decisions.md › Guards in the write, no lock](../../../docs/knowledge/decisions.md#L1218-L1237)).
Цена: проигравший гонку получает ошибку базы, которую приложение должно перевести в ответ;
сейчас это 500, а не 409 (разбор в гл. 16, согласованность). Вложенная транзакция у нас —
`SAVEPOINT`: повтор вложенной откатывает и повторяет только её
([`SqlClient.ts:106`](https://github.com/Effect-TS/effect/blob/effect%404.2.0/packages/effect/src/sql/SqlClient.ts#L106)),
а прерванную базой внешнюю не спасает.

#### Из источника

«a `SELECT` query (without a `FOR UPDATE/SHARE` clause) sees only data committed before the query
began» ([Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html)).
«Row-level locks do not affect data querying; they block only writers and lockers to the same row»
([Explicit Locking](https://www.postgresql.org/docs/current/explicit-locking.html)). «If a
conflicting row has been inserted by an as-yet-uncommitted transaction, the would-be inserter must
wait to see if that transaction commits» ([Index Uniqueness
Checks](https://www.postgresql.org/docs/current/index-unique-checks.html)).

#### У нас

`Transaction.run` оборачивает `SqlClient.withTransaction`
([`db-transaction.ts:4-17`](../../../packages/db/db-transaction.ts#L4-L17)); сообщение и Run
коммитятся вместе в `AskChatService.ask`
([`ask-chat.service.ts:70-87`](../../../application/chat/services/ask-chat.service.ts#L70-L87));
разбор гонки — гл. 16, согласованность.

Подробнее: [database.md › Guards и Transactions](../../../docs/knowledge/database.md#L218-L295) —
все наши защиты записи.

<a id="p-drizzle"></a>
### 5.4 Drizzle на Effect — таблицы в TypeScript, запросы как `Effect`

#### Определение

Drizzle — ORM, где таблица объявлена кодом TypeScript, а запрос строится методами, похожими на SQL.
Три его части у нас:

- **Таблица**: `snakeCase.table('runs', { chatId: uuid() … })` — имена столбцов пишутся в
  camelCase, в базу уходят в snake_case (`chat_id`).
- **Схема из таблицы**: `createSelectSchema(runs, …)` из `drizzle-orm/effect-schema` выводит
  `Schema` Effect из столбцов, так что тип строки не пишется второй раз (`run.table.ts:98`).
- **Отношения**: `defineRelations` объявляет связи один раз (`relations.ts:8-22`), и
  `db.query.<table>` знает, что вернёт `with`.

Драйвер — `drizzle-orm/effect-postgres` поверх `PgClient` из `@effect/sql-pg`
(`db.client.ts:1-24`), поэтому каждый запрос — `Effect`, а не `Promise`, и транзакция `@effect/sql`
сама подхватывает запросы Drizzle внутри неё.

Почему Drizzle, а не только Effect SQL (11-23 — 11-24): Effect SQL пишет SQL и умеет применять
миграции, но сами миграции пишутся руками
([`10_basics.ts:57-59`](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/40_sql/10_basics.ts#L57-L59),
пример с SQL `CREATE TABLE` в коде);
Drizzle генерирует их из таблиц. Ваши слова: «I don't want write migrations manually» (11-24). После
двухдневного пробного варианта Drizzle остался. Цена: в слое данных встречаются типы двух библиотек,
и обновление одной ждёт совместимости другой.

#### Из источника

[Drizzle: SQL schema declaration](https://orm.drizzle.team/docs/sql-schema-declaration) — таблица
как код; [Indexes & Constraints](https://orm.drizzle.team/docs/indexes-constraints) — `check`,
`unique`, `foreignKey`, `uniqueIndex().where()`.

#### У нас

`run.table.ts:44-99`; почему все таблицы в одном `kernel/data` —
[decisions.md › The data at the centre](../../../docs/knowledge/decisions.md#L1121-L1147); модель
поверх строки — гл. 15, модель и строка.

Подробнее: [database.md:1-12](../../../docs/knowledge/database.md#L1-L12) — устройство слоя данных.

<a id="p-migrations"></a>
### 5.5 Миграции drizzle-kit — как схема доходит до базы

#### Определение

Миграция — файл SQL, который переводит базу из одной версии схемы в следующую. `drizzle-kit
generate` сравнивает файлы таблиц с последним снимком (`snapshot.json`) и пишет папку
`<время>_<имя>/` с `migration.sql` и новым снимком; базы для этого не нужно
(`drizzle.config.ts:3`). Применённые миграции база записывает в таблицу-журнал
(`drizzle.__drizzle_migrations`), поэтому каждая выполняется один раз. Отсюда правило: миграцию,
которую уже выполнила база с данными, не правят — правка до этой базы не дойдёт.

У нас пока одна миграция `init`
([`kernel/data/migrations/20261126125848_init`](../../../kernel/data/migrations/)): до первой
развёрнутой базы с данными любая правка таблицы удаляет папку и генерирует `init` заново
(`make migration NAME=init`), а `make migration-check` проверяет, что таблицы и миграции совпадают.
Применяет их стек при развёртывании: свойство `migrations` кластера Aurora
(`database.resource.ts:37-39`; разбор в гл. 11, инфраструктура у нас). Цена: каждая правка схемы
пересоздаёт локальные базы; две ветки с правкой таблиц сходятся двумя `init`, и одну генерируют ещё
раз ([decisions.md › One initial migration](../../../docs/knowledge/decisions.md#L2118-L2134)).

#### Из источника

«Only delete a migration that no database has run yet. The migrator does not undo SQL that already
ran» (вендорный `repos/drizzle/drizzle-kit/skills/drizzle/migrations.md`, раздел «Errors in the
migrations folder»).

Подробнее: [database.md › Migrations](../../../docs/knowledge/database.md#L347-L378) — команды и
правила; [Drizzle: migrations](https://orm.drizzle.team/docs/migrations) — `generate` против `push`.

### Запомнить

- Ограничение базы — последняя защита правила; приложение проверяет его раньше, чтобы ответить
  понятным отказом, а не 500.
- `LATERAL` разрешает подзапросу во `FROM` читать текущую строку слева; `LEFT JOIN LATERAL (… LIMIT
  1) ON true` даёт «самый новый Run на чат», и так его строит наш `findFirst({ with: { run } })`.
- При Read Committed обычный `SELECT` ничего не блокирует; `UPDATE` держит изменённые строки до
  `COMMIT`, второй писатель ждёт и заново проверяет `WHERE`.
- Две вставки активного Run в один чат: вторая ждёт на частичном уникальном индексе и падает, когда
  первая коммитит.
- drizzle-kit генерирует миграцию из таблиц; журнал выполняет её один раз, поэтому выполненную
  миграцию не правят.

### Применить

Необязательно, **нужен Docker**. Файлы не меняются.

1. `make worktree NAME=book-ch05-sql`, в нём `make app-start`; задайте вопрос в двух
   чатах через приложение, чтобы были строки.
2. Возьмите `DATABASE_URL` из `.alchemy/app.env` и замените в нём `sslmode=verify-full` на
   `sslmode=require`: сертификат floci наш процесс не проверяет
   ([database.md › The local database](../../../docs/knowledge/database.md#L380-L392)), и `psql`
   с `verify-full` предположительно его отвергнет. Затем `psql "<этот URL>"`. Этот шаг не
   запускался.
3. Напишите запрос из 5.2 и сравните `EXPLAIN` своего запроса и SQL из 5.2.
4. В двух сессиях `psql`: `BEGIN;`, затем в каждой вставьте `queued` Run в один и тот же чат без
   активного Run:
   `INSERT INTO runs (chat_id, user_id, user_message_id, status, created_at, updated_at) SELECT
   chat_id, user_id, id, 'queued', now(), now() FROM messages WHERE chat_id = '<id>' AND author =
   'user' LIMIT 1;`. Вторая сессия должна зависнуть; после `COMMIT;` в первой — упасть с
   `duplicate key value violates unique constraint "runs_chat_id_active_index"`.
5. `make worktree-remove DIR=<путь к worktree>` — он уничтожает стадию и удаляет worktree.

Без Docker ответьте на шаг 4 по 5.3: кто ждёт, на чём и чем кончится.

### Проверить себя

1. Блокирует ли `SELECT` внутри транзакции прочитанную строку?
   <details>Нет: обычный `SELECT` строк не блокирует, только `FOR UPDATE/SHARE` (5.3).</details>
2. Что разрешает и что запрещает `runs_chat_id_active_index`?
   <details>Запрещает второй Run в статусе `queued` или `generating` в одном чате; завершённых Run
   может быть сколько угодно (5.1).</details>
3. Почему Drizzle остался после пробы Effect SQL?
   <details>Effect SQL не генерирует миграции, их пришлось бы писать руками; drizzle-kit генерирует
   их из таблиц (5.4).</details>

### Примечания

- SQL в 5.2 получен через драйвер `pg-proxy`, а не `effect-postgres`; оба строят его классом
  `PgDialect`, поэтому предполагаю, что текст совпадает. На живой базе не выполнялся.
- Ожидаемый текст ошибки в «Применить», шаг 4, — по документации Postgres, не проверен запуском.
