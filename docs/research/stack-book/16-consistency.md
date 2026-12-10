## Глава 16. Согласованность: транзакции, гонки, статусы и HTTP-коды на примере Run

### Зачем эта глава

Модель и таблица готовы ([гл. 14](14-tactical-modelling.md) и [гл. 15](15-model-and-row.md)); теперь
два запроса пишут одно и то же в одну миллисекунду. Глава учит решать, что входит в транзакцию,
предсказывать, кто выиграет гонку двух писателей, и выбирать HTTP-код, который увидит проигравший.
Она отвечает на Ваши «transaction? As I understand it will lock row until transaction commit»
(23.11) и на путь 400 → 409 → 404 для одного случая (20–21.11). Механику Postgres — изоляцию и
блокировки — объясняет [гл. 5, Postgres и Drizzle](05-postgres-drizzle.md#p-transaction).

<a id="fig-16-1"></a>
![Запись с условием: победитель и проигравший](figures/n16-guarded-update.svg)
*Рис. 16.1 — Запись с условием: из двух `UPDATE … WHERE id AND status` строку меняет только первый,
второй не находит её и умирает, ничего не записав.*

<a id="p-transaction-boundary"></a>
### 16.1 Граница транзакции

#### Определение

**Транзакция** — группа операторов, которая фиксируется целиком или не фиксируется вовсе.
**Граница** — что входит внутрь. Зачем: строки, осмысленные только вместе (сообщение и его Run в
очереди), не должны остаться по одной. Цена: всё внутри держит соединение из пула до коммита, а
ничто вне базы — очередь, бакет, модель — в транзакцию не входит и не откатывается с ней.

#### У нас

Транзакцию открывает один путь — `Transaction.run`
([`decisions.md:1238-1273`](../../knowledge/decisions.md#one-way-to-open-a-transaction)):

```ts
// packages/db/db-transaction.ts:11-17
make: Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient
  return {
    run: (self) =>
      sql.withTransaction(self).pipe(Effect.catchTag('SqlError', (error) => Effect.die(error))),
  }
}),
```

Сервис, который знает, что фиксируется вместе, пишет `.pipe(transaction.run)` на свои записи
(`AskChatService.ask`,
[`ask-chat.service.ts:75-87`](../../../application/chat/services/ask-chat.service.ts#L75-L87)).
Репозиторий транзакций не открывает и параметра не берёт: каждый его вызов внутри присоединяется
через соединение, которое `@effect/sql` держит в контексте файбера. `run` внутри `run` — savepoint
внешней транзакции: он откатывается один и фиксируется вместе с внешней (`withTransaction` "uses
savepoints for nested transactions",
[`SqlClient.ts:666-667`](../../../repos/effect/packages/effect/src/sql/SqlClient.ts#L666-L667)).

**Вне транзакции** остаются: вызов модели — `ReplyChatService` сначала получает ответ, ничего не
записывая, и только потом открывает короткую транзакцию, так что ни одно соединение из пула не ждёт
Anthropic
([`reply-chat.service.ts:71-109`](../../../application/chat/services/reply-chat.service.ts#L71-L109));
отправка в SQS — после коммита
([`ask-chat.service.ts:89-93`](../../../application/chat/services/ask-chat.service.ts#L89-L93)); S3.
Гайд держит транзакцию внутри модуля, у нас она одна на use case над любыми модулями — статус: — (в
старой книге departed: одна транзакция на use case). Цена: если процесс умрёт между коммитом и
отправкой, Run навсегда останется `queued`, а чат занятым; лечит это outbox ([гл. 10, обмен
сообщениями у нас](10-our-messaging.md#p-outbox-ours)).

Подробнее: [`database.md:272-295`](../../knowledge/database.md#transactions) — что присоединяется;
[старая книга, гл. 5][pb-L880] — граница гайда и наша с рисунком.

<a id="p-optimistic-concurrency"></a>
### 16.2 Условие в записи вместо блокировки

#### Определение

**Оптимистичное управление параллельностью** (optimistic concurrency control): чтение ничего не
блокирует, а запись несёт условие «строка всё ещё такая, какой я её прочёл». Если кто-то успел
раньше, запись не находит строку, и проигравший узнаёт об этом сразу, ничего не изменив. Зачем:
проверка остаётся чистой функцией над обычным чтением, а строки не держатся занятыми, пока идёт
другая работа. Цена: проигравший получает отказ после работы, а не ждёт своей очереди.

#### Из источника

> Prevents conflicts between concurrent business transactions by detecting a conflict and rolling
> back the transaction.

[Fowler: Optimistic Offline Lock](https://martinfowler.com/eaaCatalog/optimisticOfflineLock.html)

#### У нас

Условие — статус, который прочёл вызывающий; у нас это называется write guard:

```ts
// application/chat/services/run.service.ts:56-61
const update = Effect.fn('RunService.update')(function* (from: Run, to: Run) {
  const { set, row } = yield* RowCodec.makeUpdate(Run)(to)

  yield* runs.update(row, Where.encode({ id: from.id, status: from.status }))
  return new Run({ ...to, ...set })
})
```

`RunRepository.update` умирает, если запись не изменила ни одной строки (§15.6). Два воркера
получили одно сообщение и оба прочли Run в `queued`. Первый пишет `generating`; у второго `WHERE
status = 'queued'` не находит строки, его обработка умирает в `start`, раньше хвоста `onError`,
и потому ничего не портит: ответ первого остаётся
([`decisions.md:2067-2069`](../../knowledge/decisions.md#a-runs-job-on-interrupt-and-on-two-deliveries)).
Вставка работает так же через частичный уникальный индекс: второй активный Run в чате база не
примет. Это и есть Idempotent Receiver по статусу из [гл. 7, паттерны
интеграции](07-integration-patterns.md#p-delivery-failures): повторная доставка не повторяет работу.
Статус: **применён** (по статусу, без таблицы обработанных id).

Почему без `SELECT … FOR UPDATE`: блокировка привязала бы проверку к транзакции и держала бы строки,
пока идёт остальная работа, а чтение получило бы опцию, меняющую его контракт
([`decisions.md:1218-1237`](../../knowledge/decisions.md#guards-in-the-write-no-lock)). Цена
решения: в api проигравший, который прочёл до коммита победителя, получает `500`, а не понятный
отказ; лимит числа записей на владельца может пропустить по одной лишней записи на каждый
параллельный запрос
([`database.md:249-254`](../../knowledge/database.md#guards)). Как гонка выглядит в самой базе,
показывает [рис. 5.2](05-postgres-drizzle.md#fig-5-2) в гл. 5; почему `update` берёт два Run, а
не `where`, — [гл. 12, Effect у нас](12-our-effect.md#p-curried-move).

Подробнее: [Postgres: Explicit
Locking](https://www.postgresql.org/docs/current/explicit-locking.html#LOCKING-ROWS) — что делает
`FOR UPDATE`; [`database.md:218-271`](../../knowledge/database.md#guards) — все условия.

<a id="p-run-life"></a>
### 16.3 Жизнь Run

<a id="fig-16-2"></a>
![Состояния Run: queued, generating, done, failed; done и failed конечны.](figures/13-run-states.svg)
*Рис. 16.2 — Состояния Run: каждый переход — ход `RunMove`, записанный под прочитанным статусом;
`done` и `failed` переходов не имеют.*

Каждая стрелка — ход модели, который пишет `RunService.update`, и в скобках тот, кто его вызывает
([`database.md:296-312`](../../knowledge/database.md#a-runs-life)):

- **→ `queued`**: `RunService.create` (`AskChatService.ask` и `retry`).
- **`queued` → `generating`**: `RunMove.start` (`ReplyChatService.reply`).
- **`queued` → `failed`**: `RunMove.fail` (`AskChatService`, когда SQS отказал в отправке).
- **`generating` → `done`**: `RunMove.complete` (`ReplyChatService.reply`).
- **`generating` → `failed`**: `RunMove.fail` (хвост ответа; или старт, нашедший Run уже начатым).

**Застрявший Run** держит чат занятым. Run умершего воркера чинит следующая доставка — после
visibility timeout очереди: `RunPolicy.ensureUnstarted` находит его в `generating` и переводит в
`failed`
([`reply-chat.service.ts:60-69`](../../../application/chat/services/reply-chat.service.ts#L60-L69)).
Не чинится ничем: база недоступна на всех трёх доставках (запись уходит в dead-letter queue),
процесс умер между коммитом и отправкой. Такой Run правят руками
([`database.md:314-325`](../../knowledge/database.md#stuck-runs)). Чистки по возрасту нет, по Вашему
"lets don't play with time" (11.11): по одному возрасту нельзя отличить мёртвый Run от ждущего в
очереди.

<a id="p-http-statuses"></a>
### 16.4 HTTP-коды отказов

#### Определение

Код ответа говорит клиенту, **кто может исправить** проблему. Правило выбора: клиент исправит
запрос — `400`; исправлять нечего, ресурса нет для этого пользователя — `404`; ресурс есть, но его
состояние сейчас не позволяет — `409`, повторить позже; ошибка наша или гонка, которой код не дал
имени — `500`. Цена: каждый код — часть контракта API; смена кода ломает клиента.

#### Из источника

> The 409 (Conflict) status code indicates that the request could not be completed due to a
> conflict with the current state of the target resource.
>
> An origin server that wishes to "hide" the current existence of a forbidden target resource MAY
> instead respond with a status code of 404 (Not Found).

[RFC 9110 §15.5.10](https://www.rfc-editor.org/rfc/rfc9110#section-15.5.10),
[§15.5.4](https://www.rfc-editor.org/rfc/rfc9110#section-15.5.4)

#### У нас

Код стоит на классе ошибки (`{ httpApiStatus: 409 }`,
[`chat.model.ts:37-41`](../../../application/chat/domain/chat.model.ts#L37-L41)).

| Код | Значение | Кто исправит | У нас |
|---|---|---|---|
| 400 | запрос неверен | клиент | `RequestInvalidError` |
| 401 | секрет неизвестен | клиент | `IdentityUnknownError` |
| 404 | нет для этого пользователя | — | `ChatNotFoundError`, `RunNotFoundError` |
| 409 | состояние не позволяет | пользователь, позже | `ChatBusyError`, `RunNotRetryableError` |
| 500 | наша ошибка, безымянная гонка | мы | дефект |
| 202 | принято, работа в очереди | — | `ask`, `retryRun` |

Чужой чат отвечает `404`, а не `403`: для чужого пользователя чата нет, и RFC разрешает так скрыть
его существование. `202` получает и вопрос, чью отправку SQS отказал: сообщение сохранено, а Run в
ответе уже `failed`; его повторяют через `POST /chats/:chatId/runs`
([`database.md:339-345`](../../knowledge/database.md#the-sends)).

Ваш путь по одному случаю — сообщения несуществующего чата. Сначала был `409`; 20.11 Вы сказали:
"409 because we ask messages for not existed chat this is bad request status", и код стал `400`;
21.11 — "404, but this how well apis define such cases", и три маршрута вернулись к `404`. Итог
совпадает с правилом выше: запрос корректен, чата просто нет.

Подробнее: [RFC 9110 §15](https://www.rfc-editor.org/rfc/rfc9110#section-15) — все коды;
[`application/CLAUDE.md`](../../../application/CLAUDE.md) — код на классе ошибки.

<a id="p-race-409-500"></a>
### 16.5 Гонка: 409 или 500

Два вопроса в один свободный чат одновременно: оба читают «активного Run нет», оба проходят
`ChatPolicy.ensureNotBusy`, оба вставляют Run. Индекс отказывает второму, тот умирает, его
транзакция откатывается целиком, а клиент получает голый `500`. E2e-тест это фиксирует: из двух
одновременных вопросов один «stored», другой «refused» — `ChatBusyError` или `500`
([`chat.e2e.ts:98-130`](../../../apps/e2e/api/chat.e2e.ts#L98-L130)). Окно — несколько миллисекунд
между проверкой и вставкой; двойной клик, второй запрос которого приходит после сохранения первого
Run, уже получает `409`. Вы отложили это решение 23.11; оно в
[`roadmap.md:761-770`](../../knowledge/roadmap.md#later) с путями выхода:

- **A. Типизированный отказ вставки.** Вставка падает `RunActiveError`, `RunService.create`
  переводит её в `ChatBusyError`. Цена: исключение из правила «запись умирает там, где промахнулась»
  в `repositories.md`, и слой данных должен узнать нарушение индекса в ошибке Postgres.
- **B. `SELECT … FOR UPDATE` на чат до проверки.** Второй ждёт коммита первого, читает активный Run
  и получает `409`. Цена: блокировка, которую отвергло решение «Guards in the write, no lock»;
  чтение чата меняет контракт, а строка чата занята до конца транзакции.
- **C. Уровень изоляции Serializable** (этого пути в roadmap нет). Postgres обрывает одну из
  конфликтующих транзакций, и use case повторяют: "Applications using this level must be prepared to
  retry transactions due to serialization failures"
  ([Postgres](https://www.postgresql.org/docs/current/transaction-iso.html#XACT-SERIALIZABLE)).
  Цена: цикл повтора вокруг use case, больше обрывов под нагрузкой; узнает ли Postgres именно этот
  конфликт раньше индекса — не проверено.

Это Ваше открытое решение; выбор здесь не делается.

### Запомнить

- Транзакцию открывает только `Transaction.run`; репозитории присоединяются через контекст, а вызов
  модели, SQS и S3 остаются снаружи.
- Запись несёт условие на прочитанный статус: из двух писателей строку меняет первый, второй
  умирает, ничего не записав.
- Run чинит себя только следующей доставкой; без доставки или без базы его правят руками.
- `400` — исправит клиент, `404` — нет для этого пользователя, `409` — мешает состояние, `500` —
  наша ошибка.
- Гонка двух вопросов сегодня даёт `500`; три пути её закрыть — открытое решение.

### Применить

Worktree `book-ch16-race`; после — откройте его как отдельную ветку, если решите делать, или
удалите: отбросьте правки (`git restore .`, новые файлы — `rm` по имени из `git status`), затем
`make worktree-remove DIR=<путь>` и `git branch -D wt/book-ch16-race`.

1. Файлы: `application/chat/services/ask-chat.service.ts`,
   `application/chat/__tests__/services/ask-chat.service.test.ts`.
2. Найдите, где всплывает отказ второй вставки: `RunRepository.insert` → `DbQuery.orDie`.
3. Набросайте, как `AskChatService.ask` получит `ChatBusyError` вместо дефекта. Какой слой должен
   знать имя индекса?
4. Сначала тесты, их два. Unit: двойник `RunRepository` (`Layer.mock`, как в
   `chat.test-layer.ts:71`) сам падает новой ошибкой `RunActiveError`; `make test-unit` должен
   показать `ChatBusyError`. С двойником перевод внутри `RunRepository.insert` не выполняется,
   поэтому сам индекс проверяет e2e-тест рядом, в `kernel/data/__e2e__/chat/run.repository.e2e.ts`:
   два активных Run в одном чате дают `RunActiveError` (`make test-e2e`, нужен Docker).

<details><summary>Где этому место</summary>

Имя `runs_chat_id_active_index` знает слой данных, ведь индекс объявлен в `run.table.ts`.
`RunRepository.insert` переводит нарушение индекса в типизированный `RunActiveError`;
`RunService.create` переводит его в `ChatError` с причиной `ChatBusyError`; `AskChatService.ask`
ничего нового не знает. Сервис и use case имени индекса не видят. Unit-тест с двойником проверяет
только перевод в `RunService.create`; перевод в репозитории видит лишь e2e-тест над Postgres.
Набросок, не компилировался:

```ts
insert: Effect.fn('RunRepository.insert')(
  (run) => db.insert(runs).values(run),
  Effect.catchIf(isActiveIndexViolation, () => Effect.fail(new RunActiveError())),
  DbQuery.orDie,
),
```

</details>

### Проверить себя

1. Что присоединяется к транзакции `Transaction.run`, а что никогда?
2. Два воркера начинают один Run: что видит каждый?
3. Чужой чат: `403` или `404`, и почему у нас `404`?

<details><summary>Ответы</summary>

1. Все вызовы репозиториев внутри, через соединение в контексте; никогда — вызов модели, SQS и S3
   (§16.1).
2. Оба читают `queued`; первый пишет `generating`, у второго условие не находит строки, и его
   обработка умирает, ничего не испортив (§16.2).
3. `404`: для чужого пользователя чата нет, и RFC 9110 разрешает так скрыть его существование
   (§16.4).

</details>

### Примечания

- Ловит ли Serializable конфликт двух вставок раньше частичного уникального индекса — не проверено.

[pb-L880]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L880
